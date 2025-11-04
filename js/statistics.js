/**
 * Statistics Dashboard - UI Component for Stats and Leaderboard
 * 
 * This module provides Alpine.js components for displaying personal statistics
 * from localStorage and global statistics/leaderboard from Firestore.
 * 
 * Features:
 * - Personal stats dashboard
 * - Global leaderboard display
 * - Visitor counter
 * - Real-time updates
 * 
 * Author: Great Emu War Project
 * Version: 2.0.0
 */

/**
 * Statistics Dashboard Alpine.js component
 * Displays personal and global statistics
 * 
 * @returns {Object} Alpine.js reactive data object
 */
function statisticsDashboard() {
    return {
        // =======================
        // STATE VARIABLES
        // =======================
        
        /** Personal statistics from localStorage */
        personalStats: {
            gamesPlayed: 0,
            gamesWon: 0,
            gamesLost: 0,
            totalScore: 0,
            highScore: 0,
            totalCropsDestroyed: 0,
            totalTimePlayed: 0,
            lastPlayed: null
        },
        
        /** Global statistics from Firestore */
        globalStats: {
            totalVisits: 0,
            totalGamesPlayed: 0,
            lastVisit: null,
            lastGamePlayed: null
        },
        
        /** Top scores from leaderboard */
        leaderboard: [],
        
        /** Visitor count */
        visitorCount: 0,
        
        /** Loading states */
        loading: {
            personal: true,
            global: true,
            leaderboard: true
        },
        
        /** Active tab */
        activeTab: 'personal', // 'personal', 'global', 'leaderboard'
        
        // =======================
        // INITIALIZATION
        // =======================
        
        /**
         * Initialize the statistics dashboard
         * Called automatically by Alpine.js
         */
        init() {
            console.log('📊 Statistics Dashboard initialized');
            console.log('📊 Initial globalStats:', this.globalStats);
            
            // Load data immediately
            this.loadPersonalStats();
            
            // Add delay for Firestore data
            setTimeout(() => {
                console.log('📊 Loading global data after delay...');
                this.loadGlobalStats();
                this.loadLeaderboard();
                this.startRealtimeUpdates();
            }, 2000);
        },
        
        // =======================
        // DATA LOADING
        // =======================
        
        /**
         * Load personal statistics from localStorage
         */
        loadPersonalStats() {
            this.loading.personal = true;
            
            try {
                if (window.StorageManager) {
                    this.personalStats = window.StorageManager.getPlayerStats();
                    console.log('📈 Personal stats loaded:', this.personalStats);
                }
            } catch (error) {
                console.error('❌ Failed to load personal stats:', error);
            } finally {
                this.loading.personal = false;
            }
        },
        
        /**
         * Load global statistics from Firestore
         */
        async loadGlobalStats() {
            this.loading.global = true;
            
            try {
                if (window.FirestoreManager && window.FirestoreManager.isAvailable()) {
                    this.globalStats = await window.FirestoreManager.getGlobalStats();
                    this.visitorCount = await window.FirestoreManager.getVisitorCount();
                    console.log('🌍 Global stats loaded:', this.globalStats);
                    console.log('👥 Visitor count:', this.visitorCount);
                } else {
                    console.warn('⚠️ FirestoreManager not available');
                }
            } catch (error) {
                console.error('❌ Failed to load global stats:', error);
                console.error('Error details:', error.message);
            } finally {
                this.loading.global = false;
            }
        },
        
        /**
         * Load leaderboard from Firestore
         */
        async loadLeaderboard() {
            this.loading.leaderboard = true;
            
            try {
                if (window.FirestoreManager) {
                    this.leaderboard = await window.FirestoreManager.getTopScores(10);
                    console.log('🏆 Leaderboard loaded:', this.leaderboard.length, 'entries');
                }
            } catch (error) {
                console.error('❌ Failed to load leaderboard:', error);
            } finally {
                this.loading.leaderboard = false;
            }
        },
        
        // =======================
        // REAL-TIME UPDATES
        // =======================
        
        /**
         * Start real-time listeners for Firestore data
         */
        startRealtimeUpdates() {
            if (!window.FirestoreManager) return;
            
            // Listen to visitor count
            window.FirestoreManager.listenToVisitorCount((count) => {
                this.visitorCount = count;
            });
            
            // Listen to global stats
            window.FirestoreManager.listenToGlobalStats((stats) => {
                this.globalStats = stats;
            });
            
            // Listen to leaderboard
            window.FirestoreManager.listenToLeaderboard((scores) => {
                this.leaderboard = scores;
            });
            
            console.log('🔄 Real-time updates enabled');
        },
        
        // =======================
        // DATA FORMATTING
        // =======================
        
        /**
         * Format time in seconds to readable string
         * 
         * @param {number} seconds - Time in seconds
         * @returns {string} Formatted time string
         */
        formatTime(seconds) {
            if (!seconds) return '0s';
            
            const hours = Math.floor(seconds / 3600);
            const minutes = Math.floor((seconds % 3600) / 60);
            const secs = seconds % 60;
            
            if (hours > 0) {
                return `${hours}h ${minutes}m ${secs}s`;
            } else if (minutes > 0) {
                return `${minutes}m ${secs}s`;
            } else {
                return `${secs}s`;
            }
        },
        
        /**
         * Format date to readable string
         * 
         * @param {string|Date} date - Date to format
         * @returns {string} Formatted date string
         */
        formatDate(date) {
            if (!date) return 'Never';
            
            try {
                const d = new Date(date);
                return d.toLocaleDateString() + ' ' + d.toLocaleTimeString();
            } catch (error) {
                return 'Invalid date';
            }
        },
        
        /**
         * Calculate win rate percentage
         * 
         * @returns {number} Win rate percentage
         */
        getWinRate() {
            if (this.personalStats.gamesPlayed === 0) return 0;
            return Math.round((this.personalStats.gamesWon / this.personalStats.gamesPlayed) * 100);
        },
        
        /**
         * Calculate average score
         * 
         * @returns {number} Average score
         */
        getAverageScore() {
            if (this.personalStats.gamesPlayed === 0) return 0;
            return Math.round(this.personalStats.totalScore / this.personalStats.gamesPlayed);
        },
        
        // =======================
        // USER ACTIONS
        // =======================
        
        /**
         * Reset personal statistics
         * Asks for confirmation before resetting
         */
        resetPersonalStats() {
            if (confirm('Are you sure you want to reset your personal statistics? This cannot be undone.')) {
                if (window.StorageManager) {
                    window.StorageManager.resetPlayerStats();
                    this.loadPersonalStats();
                    console.log('🗑️ Personal stats reset');
                    alert('Your personal statistics have been reset.');
                }
            }
        },
        
        /**
         * Export statistics as JSON file
         */
        exportStats() {
            try {
                const data = {
                    personal: this.personalStats,
                    exportedAt: new Date().toISOString()
                };
                
                const dataStr = JSON.stringify(data, null, 2);
                const dataBlob = new Blob([dataStr], { type: 'application/json' });
                const url = URL.createObjectURL(dataBlob);
                
                const link = document.createElement('a');
                link.href = url;
                link.download = `emu-war-stats-${Date.now()}.json`;
                link.click();
                
                URL.revokeObjectURL(url);
                console.log('📥 Stats exported');
            } catch (error) {
                console.error('❌ Failed to export stats:', error);
                alert('Failed to export statistics. Please try again.');
            }
        },
        
        /**
         * Refresh all data
         */
        async refreshAll() {
            console.log('🔄 Refreshing all statistics...');
            this.loadPersonalStats();
            await this.loadGlobalStats();
            await this.loadLeaderboard();
        },
        
        /**
         * Switch active tab
         * 
         * @param {string} tab - Tab name ('personal', 'global', 'leaderboard')
         */
        switchTab(tab) {
            this.activeTab = tab;
            console.log('📑 Switched to tab:', tab);
            
            // Reload data when switching to global or leaderboard tabs
            if (tab === 'global') {
                console.log('📊 Reloading global stats...');
                this.loadGlobalStats();
            } else if (tab === 'leaderboard') {
                console.log('🏆 Reloading leaderboard...');
                this.loadLeaderboard();
            }
        }
    };
}

/**
 * Visitor Counter Alpine.js component
 * Simple counter display with real-time updates
 * 
 * @returns {Object} Alpine.js reactive data object
 */
function visitorCounter() {
    return {
        count: 0,
        loading: true,
        
        /**
         * Initialize visitor counter
         */
        init() {
            console.log('👥 Initializing visitor counter component...');
            console.log('👥 Current count:', this.count);
            console.log('👥 FirestoreManager available?', typeof window.FirestoreManager !== 'undefined');
            
            // Wait a bit for FirestoreManager to be ready
            setTimeout(() => {
                console.log('👥 Delayed initialization starting...');
                this.loadCount();
                this.startRealtimeUpdates();
            }, 2000); // Increased to 2 seconds
        },
        
        /**
         * Load initial visitor count
         */
        async loadCount() {
            this.loading = true;
            try {
                if (window.FirestoreManager && window.FirestoreManager.isAvailable()) {
                    const count = await window.FirestoreManager.getVisitorCount();
                    this.count = count || 0;
                    console.log('👥 Visitor count loaded:', this.count);
                } else {
                    console.warn('⚠️ FirestoreManager not available for visitor count');
                    this.count = 0;
                }
            } catch (error) {
                console.error('❌ Failed to load visitor count:', error);
                this.count = 0;
            } finally {
                this.loading = false;
            }
        },
        
        /**
         * Start real-time updates
         */
        startRealtimeUpdates() {
            if (window.FirestoreManager && window.FirestoreManager.isAvailable()) {
                window.FirestoreManager.listenToVisitorCount((count) => {
                    this.count = count || 0;
                    console.log('👥 Visitor count updated (real-time):', this.count);
                });
            }
        },
        
        /**
         * Format count with commas
         * 
         * @returns {string} Formatted count
         */
        getFormattedCount() {
            if (this.loading) return 'Loading...';
            return (this.count || 0).toLocaleString();
        }
    };
}

// Make functions globally available
window.statisticsDashboard = statisticsDashboard;
window.visitorCounter = visitorCounter;

console.log('📊 Statistics module loaded');
console.log('✅ statisticsDashboard function:', typeof statisticsDashboard);
console.log('✅ visitorCounter function:', typeof visitorCounter);

// Add a test function to manually check Firestore
window.testFirestoreData = async function() {
    console.log('🧪 Testing Firestore data fetch...');
    
    if (!window.FirestoreManager) {
        console.error('❌ FirestoreManager not available');
        return;
    }
    
    try {
        const visitorCount = await window.FirestoreManager.getVisitorCount();
        console.log('✅ Visitor count:', visitorCount);
        
        const globalStats = await window.FirestoreManager.getGlobalStats();
        console.log('✅ Global stats:', globalStats);
        
        const leaderboard = await window.FirestoreManager.getTopScores(10);
        console.log('✅ Leaderboard:', leaderboard);
        
        return {
            visitorCount,
            globalStats,
            leaderboard
        };
    } catch (error) {
        console.error('❌ Test failed:', error);
        return null;
    }
};

