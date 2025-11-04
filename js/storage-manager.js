/**
 * Storage Manager - Local Storage and Cookies Management
 * 
 * This module provides utilities for managing localStorage and cookies
 * to persist user preferences and game data on the client side.
 * 
 * Features:
 * - LocalStorage operations for persistent data
 * - Cookie operations for session and preference management
 * - Automatic data expiration handling
 * - Data validation and error handling
 * 
 * Author: Great Emu War Project
 * Version: 2.0.0
 */

/**
 * StorageManager - Manages all client-side storage operations
 */
const StorageManager = {
    // =======================
    // LOCAL STORAGE OPERATIONS
    // =======================
    
    /**
     * Save data to localStorage
     * Automatically stringifies objects
     * 
     * @param {string} key - Storage key
     * @param {*} value - Value to store (will be JSON stringified)
     * @returns {boolean} Success status
     */
    setLocal(key, value) {
        try {
            const serialized = JSON.stringify(value);
            localStorage.setItem(key, serialized);
            console.log(`✅ Saved to localStorage: ${key}`);
            return true;
        } catch (error) {
            console.error(`❌ Failed to save to localStorage: ${key}`, error);
            return false;
        }
    },
    
    /**
     * Get data from localStorage
     * Automatically parses JSON
     * 
     * @param {string} key - Storage key
     * @param {*} defaultValue - Default value if key doesn't exist
     * @returns {*} Stored value or default value
     */
    getLocal(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            if (item === null) return defaultValue;
            return JSON.parse(item);
        } catch (error) {
            console.error(`❌ Failed to read from localStorage: ${key}`, error);
            return defaultValue;
        }
    },
    
    /**
     * Remove data from localStorage
     * 
     * @param {string} key - Storage key
     * @returns {boolean} Success status
     */
    removeLocal(key) {
        try {
            localStorage.removeItem(key);
            console.log(`🗑️ Removed from localStorage: ${key}`);
            return true;
        } catch (error) {
            console.error(`❌ Failed to remove from localStorage: ${key}`, error);
            return false;
        }
    },
    
    /**
     * Clear all localStorage data
     * Use with caution!
     * 
     * @returns {boolean} Success status
     */
    clearLocal() {
        try {
            localStorage.clear();
            console.log('🗑️ Cleared all localStorage');
            return true;
        } catch (error) {
            console.error('❌ Failed to clear localStorage', error);
            return false;
        }
    },
    
    // =======================
    // COOKIE OPERATIONS
    // =======================
    
    /**
     * Set a cookie with optional expiration
     * 
     * @param {string} name - Cookie name
     * @param {*} value - Cookie value (will be JSON stringified)
     * @param {number} days - Days until expiration (default: 365)
     * @param {string} path - Cookie path (default: '/')
     * @returns {boolean} Success status
     */
    setCookie(name, value, days = 365, path = '/') {
        try {
            const serialized = JSON.stringify(value);
            const expires = new Date();
            expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
            
            const cookie = `${encodeURIComponent(name)}=${encodeURIComponent(serialized)}; expires=${expires.toUTCString()}; path=${path}; SameSite=Lax`;
            document.cookie = cookie;
            
            console.log(`🍪 Set cookie: ${name}`);
            return true;
        } catch (error) {
            console.error(`❌ Failed to set cookie: ${name}`, error);
            return false;
        }
    },
    
    /**
     * Get a cookie value
     * 
     * @param {string} name - Cookie name
     * @param {*} defaultValue - Default value if cookie doesn't exist
     * @returns {*} Cookie value or default value
     */
    getCookie(name, defaultValue = null) {
        try {
            const nameEQ = encodeURIComponent(name) + "=";
            const cookies = document.cookie.split(';');
            
            for (let i = 0; i < cookies.length; i++) {
                let cookie = cookies[i].trim();
                if (cookie.indexOf(nameEQ) === 0) {
                    const value = decodeURIComponent(cookie.substring(nameEQ.length));
                    try {
                        return JSON.parse(value);
                    } catch {
                        return value;
                    }
                }
            }
            return defaultValue;
        } catch (error) {
            console.error(`❌ Failed to get cookie: ${name}`, error);
            return defaultValue;
        }
    },
    
    /**
     * Delete a cookie
     * 
     * @param {string} name - Cookie name
     * @param {string} path - Cookie path (default: '/')
     * @returns {boolean} Success status
     */
    deleteCookie(name, path = '/') {
        try {
            document.cookie = `${encodeURIComponent(name)}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${path}`;
            console.log(`🗑️ Deleted cookie: ${name}`);
            return true;
        } catch (error) {
            console.error(`❌ Failed to delete cookie: ${name}`, error);
            return false;
        }
    },
    
    // =======================
    // GAME-SPECIFIC STORAGE
    // =======================
    
    /**
     * Save player statistics
     * Stores in localStorage for persistence
     * 
     * @param {Object} stats - Player statistics object
     * @returns {boolean} Success status
     */
    savePlayerStats(stats) {
        const currentStats = this.getLocal('playerStats', {
            gamesPlayed: 0,
            gamesWon: 0,
            gamesLost: 0,
            totalScore: 0,
            highScore: 0,
            totalCropsDestroyed: 0,
            totalTimePlayed: 0,
            lastPlayed: null
        });
        
        // Merge and update stats
        const updatedStats = {
            gamesPlayed: (currentStats.gamesPlayed || 0) + (stats.gamesPlayed || 0),
            gamesWon: (currentStats.gamesWon || 0) + (stats.gamesWon || 0),
            gamesLost: (currentStats.gamesLost || 0) + (stats.gamesLost || 0),
            totalScore: (currentStats.totalScore || 0) + (stats.score || 0),
            highScore: Math.max(currentStats.highScore || 0, stats.score || 0),
            totalCropsDestroyed: (currentStats.totalCropsDestroyed || 0) + (stats.cropsDestroyed || 0),
            totalTimePlayed: (currentStats.totalTimePlayed || 0) + (stats.timePlayed || 0),
            lastPlayed: new Date().toISOString()
        };
        
        return this.setLocal('playerStats', updatedStats);
    },
    
    /**
     * Get player statistics
     * 
     * @returns {Object} Player statistics
     */
    getPlayerStats() {
        return this.getLocal('playerStats', {
            gamesPlayed: 0,
            gamesWon: 0,
            gamesLost: 0,
            totalScore: 0,
            highScore: 0,
            totalCropsDestroyed: 0,
            totalTimePlayed: 0,
            lastPlayed: null
        });
    },
    
    /**
     * Reset player statistics
     * 
     * @returns {boolean} Success status
     */
    resetPlayerStats() {
        return this.removeLocal('playerStats');
    },
    
    /**
     * Save user preferences
     * Stores in both localStorage and cookies for redundancy
     * 
     * @param {Object} preferences - User preferences object
     * @returns {boolean} Success status
     */
    savePreferences(preferences) {
        const success1 = this.setLocal('userPreferences', preferences);
        const success2 = this.setCookie('userPreferences', preferences, 365);
        return success1 && success2;
    },
    
    /**
     * Get user preferences
     * Tries localStorage first, then cookies
     * 
     * @returns {Object} User preferences
     */
    getPreferences() {
        let prefs = this.getLocal('userPreferences');
        if (!prefs) {
            prefs = this.getCookie('userPreferences');
        }
        
        // Return default preferences if none found
        return prefs || {
            theme: 'light',
            soundEnabled: true,
            difficulty: 'normal',
            showTutorial: true,
            username: ''
        };
    },
    
    /**
     * Track session data
     * Uses session storage for temporary data
     * 
     * @param {string} key - Session key
     * @param {*} value - Value to store
     * @returns {boolean} Success status
     */
    setSession(key, value) {
        try {
            sessionStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error(`❌ Failed to set session: ${key}`, error);
            return false;
        }
    },
    
    /**
     * Get session data
     * 
     * @param {string} key - Session key
     * @param {*} defaultValue - Default value if key doesn't exist
     * @returns {*} Session value or default value
     */
    getSession(key, defaultValue = null) {
        try {
            const item = sessionStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error(`❌ Failed to get session: ${key}`, error);
            return defaultValue;
        }
    },
    
    // =======================
    // UTILITY METHODS
    // =======================
    
    /**
     * Check if localStorage is available
     * Some browsers in private mode may disable localStorage
     * 
     * @returns {boolean} True if localStorage is available
     */
    isLocalStorageAvailable() {
        try {
            const test = '__localStorage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (error) {
            return false;
        }
    },
    
    /**
     * Check if cookies are enabled
     * 
     * @returns {boolean} True if cookies are enabled
     */
    areCookiesEnabled() {
        try {
            document.cookie = 'cookietest=1';
            const cookiesEnabled = document.cookie.indexOf('cookietest=') !== -1;
            document.cookie = 'cookietest=1; expires=Thu, 01-Jan-1970 00:00:01 GMT';
            return cookiesEnabled;
        } catch (error) {
            return false;
        }
    },
    
    /**
     * Get storage information
     * Returns availability and usage stats
     * 
     * @returns {Object} Storage information
     */
    getStorageInfo() {
        return {
            localStorageAvailable: this.isLocalStorageAvailable(),
            cookiesEnabled: this.areCookiesEnabled(),
            localStorageUsed: this.getLocalStorageUsage(),
            cookieCount: this.getCookieCount()
        };
    },
    
    /**
     * Get approximate localStorage usage in bytes
     * 
     * @returns {number} Storage size in bytes
     */
    getLocalStorageUsage() {
        if (!this.isLocalStorageAvailable()) return 0;
        
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                total += localStorage[key].length + key.length;
            }
        }
        return total;
    },
    
    /**
     * Get number of cookies
     * 
     * @returns {number} Cookie count
     */
    getCookieCount() {
        const cookies = document.cookie.split(';');
        return cookies.filter(c => c.trim().length > 0).length;
    },
    
    /**
     * Export all data as JSON
     * Useful for backups and debugging
     * 
     * @returns {Object} All stored data
     */
    exportAllData() {
        const data = {
            localStorage: {},
            cookies: {},
            sessionStorage: {},
            timestamp: new Date().toISOString()
        };
        
        // Export localStorage
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            data.localStorage[key] = this.getLocal(key);
        }
        
        // Export cookies
        const cookies = document.cookie.split(';');
        cookies.forEach(cookie => {
            const parts = cookie.split('=');
            if (parts.length >= 2) {
                const name = decodeURIComponent(parts[0].trim());
                data.cookies[name] = this.getCookie(name);
            }
        });
        
        // Export sessionStorage
        for (let i = 0; i < sessionStorage.length; i++) {
            const key = sessionStorage.key(i);
            data.sessionStorage[key] = this.getSession(key);
        }
        
        return data;
    }
};

// Export for use in other modules
window.StorageManager = StorageManager;

console.log('💾 StorageManager initialized');
console.log('Storage Info:', StorageManager.getStorageInfo());

