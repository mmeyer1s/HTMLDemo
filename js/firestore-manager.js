/**
 * Firestore Manager - Cloud Database Management
 * 
 * This module provides utilities for managing Firestore database operations
 * including leaderboard, visitor tracking, and global statistics.
 * 
 * Features:
 * - Global leaderboard system
 * - Visitor counter and tracking
 * - Real-time statistics
 * - Error handling and offline support
 * 
 * Author: Great Emu War Project
 * Version: 2.0.0
 */

import { app } from './firebase-config.js';
import { 
    getFirestore, 
    collection, 
    addDoc, 
    getDocs, 
    setDoc,
    getDoc,
    doc, 
    query, 
    orderBy, 
    limit,
    increment,
    updateDoc,
    serverTimestamp,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

/**
 * FirestoreManager - Manages all Firestore database operations
 */
class FirestoreManager {
    constructor() {
        this.db = getFirestore(app);
        this.initialized = false;
        this.listeners = [];
        
        console.log('🔥 FirestoreManager initialized');
        this.init();
    }
    
    // =======================
    // INITIALIZATION
    // =======================
    
    /**
     * Initialize Firestore connection and track visitor
     */
    async init() {
        try {
            // Track this page visit
            await this.trackVisitor();
            this.initialized = true;
            console.log('✅ Firestore connection established');
        } catch (error) {
            console.error('❌ Failed to initialize Firestore:', error);
        }
    }
    
    // =======================
    // VISITOR TRACKING
    // =======================
    
    /**
     * Track a visitor to the site
     * Increments visitor counter and logs visit
     */
    async trackVisitor() {
        try {
            const statsRef = doc(this.db, 'siteStats', 'global');
            
            // Try to get existing stats
            const statsSnap = await getDoc(statsRef);
            
            if (statsSnap.exists()) {
                // Update existing stats
                await updateDoc(statsRef, {
                    totalVisits: increment(1),
                    lastVisit: serverTimestamp()
                });
            } else {
                // Create initial stats document
                await setDoc(statsRef, {
                    totalVisits: 1,
                    totalGamesPlayed: 0,
                    lastVisit: serverTimestamp(),
                    createdAt: serverTimestamp()
                });
            }
            
            // Log individual visit
            await addDoc(collection(this.db, 'visits'), {
                timestamp: serverTimestamp(),
                userAgent: navigator.userAgent,
                referrer: document.referrer || 'direct',
                page: window.location.pathname
            });
            
            console.log('📊 Visitor tracked successfully');
        } catch (error) {
            console.error('❌ Failed to track visitor:', error);
        }
    }
    
    /**
     * Get total visitor count
     * 
     * @returns {Promise<number>} Total visitor count
     */
    async getVisitorCount() {
        try {
            console.log('📊 Fetching visitor count from Firestore...');
            const statsRef = doc(this.db, 'siteStats', 'global');
            const statsSnap = await getDoc(statsRef);
            
            if (statsSnap.exists()) {
                const data = statsSnap.data();
                console.log('📊 Firestore document data:', data);
                const count = data.totalVisits || 0;
                console.log('📊 Visitor count extracted:', count);
                return count;
            } else {
                console.warn('⚠️ siteStats/global document does not exist');
                return 0;
            }
        } catch (error) {
            console.error('❌ Failed to get visitor count:', error);
            console.error('Error details:', error.message);
            return 0;
        }
    }
    
    /**
     * Listen to visitor count changes in real-time
     * 
     * @param {Function} callback - Callback function to handle count updates
     * @returns {Function} Unsubscribe function
     */
    listenToVisitorCount(callback) {
        console.log('🔄 Setting up real-time listener for visitor count...');
        const statsRef = doc(this.db, 'siteStats', 'global');
        
        const unsubscribe = onSnapshot(statsRef, (doc) => {
            if (doc.exists()) {
                const data = doc.data();
                const count = data.totalVisits || 0;
                console.log('🔄 Real-time update - visitor count:', count);
                callback(count);
            } else {
                console.warn('⚠️ Real-time listener: document does not exist');
                callback(0);
            }
        }, (error) => {
            console.error('❌ Error listening to visitor count:', error);
            console.error('Error details:', error.message);
        });
        
        this.listeners.push(unsubscribe);
        return unsubscribe;
    }
    
    // =======================
    // LEADERBOARD SYSTEM
    // =======================
    
    /**
     * Submit a score to the leaderboard
     * 
     * @param {Object} scoreData - Score data object
     * @param {string} scoreData.playerName - Player's name
     * @param {number} scoreData.score - Final score
     * @param {number} scoreData.cropsDestroyed - Crops destroyed
     * @param {number} scoreData.timePlayed - Time played in seconds
     * @returns {Promise<boolean>} Success status
     */
    async submitScore(scoreData) {
        try {
            const { playerName, score, cropsDestroyed, timePlayed } = scoreData;
            
            // Validate score data
            if (!playerName || score === undefined) {
                console.error('❌ Invalid score data');
                return false;
            }
            
            // Add score to leaderboard collection
            await addDoc(collection(this.db, 'leaderboard'), {
                playerName: playerName.substring(0, 20), // Limit name length
                score: parseInt(score),
                cropsDestroyed: parseInt(cropsDestroyed) || 0,
                timePlayed: parseInt(timePlayed) || 0,
                timestamp: serverTimestamp(),
                date: new Date().toISOString()
            });
            
            // Update global stats - check if doc exists first
            const statsRef = doc(this.db, 'siteStats', 'global');
            const statsSnap = await getDoc(statsRef);
            
            if (statsSnap.exists()) {
                // Update existing document
                await updateDoc(statsRef, {
                    totalGamesPlayed: increment(1),
                    lastGamePlayed: serverTimestamp()
                });
            } else {
                // Create document if it doesn't exist
                await setDoc(statsRef, {
                    totalVisits: 0,
                    totalGamesPlayed: 1,
                    lastGamePlayed: serverTimestamp(),
                    createdAt: serverTimestamp()
                });
            }
            
            console.log('🏆 Score submitted successfully:', scoreData);
            console.log('📊 Global games played counter incremented');
            return true;
        } catch (error) {
            console.error('❌ Failed to submit score:', error);
            console.error('Error details:', error.message);
            return false;
        }
    }
    
    /**
     * Get top scores from leaderboard
     * 
     * @param {number} limitCount - Number of top scores to retrieve (default: 10)
     * @returns {Promise<Array>} Array of top scores
     */
    async getTopScores(limitCount = 10) {
        try {
            const leaderboardRef = collection(this.db, 'leaderboard');
            const q = query(
                leaderboardRef, 
                orderBy('score', 'desc'), 
                limit(limitCount)
            );
            
            const querySnapshot = await getDocs(q);
            const scores = [];
            
            querySnapshot.forEach((doc) => {
                scores.push({
                    id: doc.id,
                    ...doc.data()
                });
            });
            
            console.log(`📊 Retrieved ${scores.length} top scores`);
            return scores;
        } catch (error) {
            console.error('❌ Failed to get top scores:', error);
            return [];
        }
    }
    
    /**
     * Listen to leaderboard changes in real-time
     * 
     * @param {Function} callback - Callback function to handle leaderboard updates
     * @param {number} limitCount - Number of top scores to retrieve (default: 10)
     * @returns {Function} Unsubscribe function
     */
    listenToLeaderboard(callback, limitCount = 10) {
        const leaderboardRef = collection(this.db, 'leaderboard');
        const q = query(
            leaderboardRef, 
            orderBy('score', 'desc'), 
            limit(limitCount)
        );
        
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const scores = [];
            querySnapshot.forEach((doc) => {
                scores.push({
                    id: doc.id,
                    ...doc.data()
                });
            });
            callback(scores);
        }, (error) => {
            console.error('❌ Error listening to leaderboard:', error);
        });
        
        this.listeners.push(unsubscribe);
        return unsubscribe;
    }
    
    // =======================
    // GLOBAL STATISTICS
    // =======================
    
    /**
     * Get global game statistics
     * 
     * @returns {Promise<Object>} Global statistics object
     */
    async getGlobalStats() {
        try {
            console.log('📊 Fetching global stats from Firestore...');
            const statsRef = doc(this.db, 'siteStats', 'global');
            const statsSnap = await getDoc(statsRef);
            
            if (statsSnap.exists()) {
                const data = statsSnap.data();
                console.log('📊 Global stats retrieved:', data);
                return data;
            } else {
                console.warn('⚠️ siteStats/global document does not exist for global stats');
            }
            
            return {
                totalVisits: 0,
                totalGamesPlayed: 0,
                lastVisit: null,
                lastGamePlayed: null
            };
        } catch (error) {
            console.error('❌ Failed to get global stats:', error);
            console.error('Error details:', error.message);
            return {
                totalVisits: 0,
                totalGamesPlayed: 0,
                lastVisit: null,
                lastGamePlayed: null
            };
        }
    }
    
    /**
     * Listen to global statistics changes in real-time
     * 
     * @param {Function} callback - Callback function to handle stats updates
     * @returns {Function} Unsubscribe function
     */
    listenToGlobalStats(callback) {
        console.log('🔄 Setting up real-time listener for global stats...');
        const statsRef = doc(this.db, 'siteStats', 'global');
        
        const unsubscribe = onSnapshot(statsRef, (doc) => {
            if (doc.exists()) {
                const data = doc.data();
                console.log('🔄 Real-time update - global stats:', data);
                callback(data);
            } else {
                console.warn('⚠️ Real-time listener: global stats document does not exist');
                callback({
                    totalVisits: 0,
                    totalGamesPlayed: 0,
                    lastVisit: null,
                    lastGamePlayed: null
                });
            }
        }, (error) => {
            console.error('❌ Error listening to global stats:', error);
            console.error('Error details:', error.message);
        });
        
        this.listeners.push(unsubscribe);
        return unsubscribe;
    }
    
    // =======================
    // FEEDBACK SYSTEM
    // =======================
    
    /**
     * Submit user feedback
     * 
     * @param {Object} feedbackData - Feedback data object
     * @param {string} feedbackData.name - User's name
     * @param {string} feedbackData.email - User's email (optional)
     * @param {string} feedbackData.message - Feedback message
     * @param {number} feedbackData.rating - Rating 1-5 (optional)
     * @returns {Promise<boolean>} Success status
     */
    async submitFeedback(feedbackData) {
        try {
            const { name, email, message, rating } = feedbackData;
            
            if (!name || !message) {
                console.error('❌ Invalid feedback data');
                return false;
            }
            
            await addDoc(collection(this.db, 'feedback'), {
                name: name.substring(0, 50),
                email: email || '',
                message: message.substring(0, 1000),
                rating: rating || null,
                timestamp: serverTimestamp(),
                date: new Date().toISOString(),
                page: window.location.pathname
            });
            
            console.log('💬 Feedback submitted successfully');
            return true;
        } catch (error) {
            console.error('❌ Failed to submit feedback:', error);
            return false;
        }
    }
    
    // =======================
    // UTILITY METHODS
    // =======================
    
    /**
     * Clean up all listeners
     * Call this when component unmounts
     */
    cleanup() {
        this.listeners.forEach(unsubscribe => {
            if (typeof unsubscribe === 'function') {
                unsubscribe();
            }
        });
        this.listeners = [];
        console.log('🧹 Firestore listeners cleaned up');
    }
    
    /**
     * Check if Firestore is available
     * 
     * @returns {boolean} True if Firestore is available
     */
    isAvailable() {
        return this.initialized && this.db !== null;
    }
}

// Create and export singleton instance
const firestoreManager = new FirestoreManager();
export default firestoreManager;
export { firestoreManager as FirestoreManager };

// Also attach to window for easy access from other scripts
window.FirestoreManager = firestoreManager;

console.log('🔥 Firestore Manager module loaded');

