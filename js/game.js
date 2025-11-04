/**
 * Great Emu War - Game Logic
 * 
 * This file contains the complete game logic for the interactive emu war game.
 * Players control an emu using arrow keys to destroy crops while avoiding bullets.
 * 
 * Game Features:
 * - Arrow key movement controls
 * - Collision detection for crops and bullets
 * - AI soldiers that shoot at emus
 * - Score tracking and lives system
 * - Victory/defeat conditions
 * - Allied emu AI for distraction
 * 
 * Author: Great Emu War Project
 * Version: 1.0.0
 */

/**
 * Main game function that returns an Alpine.js data object
 * Contains all game state, methods, and logic
 * 
 * @returns {Object} Alpine.js reactive data object
 */
function emuGame() {
    return {
        // =======================
        // GAME STATE VARIABLES
        // =======================
        
        /** Current game state - controls which screen is shown */
        gameState: 'instructions', // 'instructions', 'playing', 'victory', 'gameOver'
        
        /** Player's current score */
        score: 0,
        
        /** Player's remaining lives */
        lives: 10,
        
        /** Number of crops destroyed by the player */
        cropsDestroyed: 0,
        
        /** Game start time for tracking play duration */
        gameStartTime: null,
        
        /** Player's name for leaderboard */
        playerName: '',
        
        /** Game difficulty level */
        difficulty: 1,
        
        /** Time survived in seconds */
        timeSurvived: 0,
        
        /** Combo multiplier */
        comboMultiplier: 1,
        
        /** Last crop destroyed time */
        lastCropTime: 0,
        
        // =======================
        // GAME ARENA SETTINGS
        // =======================
        
        /** Game arena width in pixels */
        arenaWidth: 1000,
        
        /** Game arena height in pixels */
        arenaHeight: 600,
        
        // =======================
        // PLAYER CHARACTER
        // =======================
        
        /** Player emu object with position and state */
        player: {
            x: 100,              // X position in pixels
            y: 300,              // Y position in pixels
            vx: 0,               // X velocity
            vy: 0,               // Y velocity
            direction: 1,        // 1 for right, -1 for left (affects sprite direction)
            moving: false,       // Whether the emu is currently moving (for animation)
            speed: 0.8,          // Acceleration
            maxSpeed: 6,         // Maximum speed
            friction: 0.85       // Friction/deceleration
        },
        
        // =======================
        // GAME OBJECTS ARRAYS
        // =======================
        
        /** Array of wheat crops to be destroyed */
        crops: [],
        
        /** Array of soldier positions */
        soldiers: [],
        
        /** Array of active bullets */
        bullets: [],
        
        /** Array of AI-controlled emus */
        otherEmus: [],
        
        // =======================
        // GAME TIMERS
        // =======================
        
        /** Main game loop interval ID */
        gameLoop: null,
        
        /** Bullet shooting timer interval ID */
        bulletTimer: null,
        
        // =======================
        // INITIALIZATION METHODS
        // =======================
        
        /**
         * Initialize the game component
         * Called automatically by Alpine.js when component is created
         */
        init() {
            this.setupGame();
            
            // Load player name from storage if available
            if (window.StorageManager) {
                const prefs = window.StorageManager.getPreferences();
                this.playerName = prefs.username || '';
            }
        },
        
        /**
         * Set up initial game state
         * Creates all game objects in their starting positions
         */
        setupGame() {
            // Initialize crops - start with just a few
            this.crops = [];
            this.spawnCrops(8); // Start with 8 crops
            
            // Initialize soldiers at strategic positions
            this.soldiers = [
                { id: 1, x: 50, y: 50 },      // Top-left corner
                { id: 2, x: 750, y: 100 },    // Top-right area
                { id: 3, x: 400, y: 300 }     // Bottom-center
            ];
            
            // Initialize other emus for distraction
            this.otherEmus = [
                { id: 1, x: 200, y: 200 },
                { id: 2, x: 600, y: 150 },
                { id: 3, x: 300, y: 250 },
                { id: 4, x: 500, y: 100 }
            ];
            
            // Reset game state
            this.bullets = [];
            this.score = 0;
            this.lives = 10;
            this.cropsDestroyed = 0;
            this.difficulty = 1;
            this.timeSurvived = 0;
            this.comboMultiplier = 1;
            this.lastCropTime = 0;
            
            // Reset player position and velocity
            this.player.x = 500;
            this.player.y = 300;
            this.player.vx = 0;
            this.player.vy = 0;
        },
        
        /**
         * Spawn new crops randomly in the arena
         * 
         * @param {number} count - Number of crops to spawn
         */
        spawnCrops(count) {
            const cropId = this.crops.length;
            for (let i = 0; i < count; i++) {
                this.crops.push({
                    id: cropId + i,
                    x: Math.random() * (this.arenaWidth - 100) + 50,
                    y: Math.random() * (this.arenaHeight - 100) + 50,
                    destroyed: false
                });
            }
        },
        
        // =======================
        // GAME FLOW METHODS
        // =======================
        
        /**
         * Start a new game
         * Transitions from instructions to playing state
         */
        startGame() {
            this.gameState = 'playing';
            this.setupGame();
            this.gameStartTime = Date.now(); // Track start time
            this.startGameLoop();
        },
        
        /**
         * Start the main game loop and timers
         * Begins the game's update cycle
         */
        startGameLoop() {
            // Main game loop - runs at ~20 FPS
            this.gameLoop = setInterval(() => {
                this.updateGame();
            }, 50);
            
            // Bullet shooting timer - soldiers shoot every 2 seconds
            this.bulletTimer = setInterval(() => {
                this.shootBullets();
            }, 2000);
        },
        
        /**
         * Stop all game timers
         * Called when game ends or is paused
         */
        stopGameLoop() {
            if (this.gameLoop) {
                clearInterval(this.gameLoop);
                this.gameLoop = null;
            }
            if (this.bulletTimer) {
                clearInterval(this.bulletTimer);
                this.bulletTimer = null;
            }
        },
        
        // =======================
        // GAME UPDATE METHODS
        // =======================
        
        /**
         * Main game update loop
         * Updates all game objects and checks for game end conditions
         */
        updateGame() {
            // Only update if game is actively being played
            if (this.gameState !== 'playing') return;
            
            // Update time survived
            if (this.gameStartTime) {
                this.timeSurvived = Math.floor((Date.now() - this.gameStartTime) / 1000);
            }
            
            // Apply velocity to player position
            this.updatePlayerMovement();
            
            // Update bullet positions and remove off-screen bullets
            this.updateBullets();
            
            // Check for collisions between game objects
            this.checkCollisions();
            
            // Move AI-controlled emus
            this.moveOtherEmus();
            
            // Spawn new crops periodically
            this.manageCropSpawning();
            
            // Increase difficulty over time
            this.updateDifficulty();
            
            // Check if player has lost (no lives remaining) - NO VICTORY, ENDLESS MODE
            if (this.lives <= 0) {
                this.gameState = 'gameOver';
                this.stopGameLoop();
                this.handleGameEnd(false); // Game Over
            }
        },
        
        /**
         * Update player movement with velocity and friction
         */
        updatePlayerMovement() {
            // Apply friction
            this.player.vx *= this.player.friction;
            this.player.vy *= this.player.friction;
            
            // Stop if moving very slowly
            if (Math.abs(this.player.vx) < 0.1) this.player.vx = 0;
            if (Math.abs(this.player.vy) < 0.1) this.player.vy = 0;
            
            // Update position
            this.player.x += this.player.vx;
            this.player.y += this.player.vy;
            
            // Keep player in bounds
            this.player.x = Math.max(20, Math.min(this.arenaWidth - 20, this.player.x));
            this.player.y = Math.max(20, Math.min(this.arenaHeight - 20, this.player.y));
            
            // Update moving state for animation
            this.player.moving = Math.abs(this.player.vx) > 0.5 || Math.abs(this.player.vy) > 0.5;
        },
        
        /**
         * Manage crop spawning - keep spawning crops as player destroys them
         */
        manageCropSpawning() {
            // Remove destroyed crops
            this.crops = this.crops.filter(crop => !crop.destroyed);
            
            // Keep a minimum number of crops on screen (scales with difficulty)
            const minCrops = Math.min(8 + Math.floor(this.difficulty / 2), 15);
            const activeCrops = this.crops.length;
            
            if (activeCrops < minCrops) {
                this.spawnCrops(minCrops - activeCrops);
            }
        },
        
        /**
         * Increase difficulty over time
         */
        updateDifficulty() {
            // Increase difficulty every 10 seconds
            this.difficulty = 1 + Math.floor(this.timeSurvived / 10);
        },
        
        /**
         * Update bullet positions and remove off-screen bullets
         * Called every game loop iteration
         */
        updateBullets() {
            this.bullets = this.bullets.filter(bullet => {
                // Move bullet based on its velocity
                bullet.x += bullet.vx;
                bullet.y += bullet.vy;
                
                // Remove bullets that have left the game arena
                return !(bullet.x < 0 || bullet.x > this.arenaWidth || 
                        bullet.y < 0 || bullet.y > this.arenaHeight);
            });
        },
        
        // =======================
        // INPUT HANDLING
        // =======================
        
        /**
         * Handle keyboard input for player movement
         * Responds to arrow key presses with velocity-based movement
         * 
         * @param {KeyboardEvent} event - The keyboard event
         */
        handleKeyPress(event) {
            // Only process input during active gameplay
            if (this.gameState !== 'playing') return;
            
            const key = event.key;
            let moved = false;
            
            // Process arrow key input - apply acceleration
            switch (key) {
                case 'ArrowUp':
                case 'w':
                case 'W':
                    this.player.vy -= this.player.speed;
                    moved = true;
                    break;
                case 'ArrowDown':
                case 's':
                case 'S':
                    this.player.vy += this.player.speed;
                    moved = true;
                    break;
                case 'ArrowLeft':
                case 'a':
                case 'A':
                    this.player.vx -= this.player.speed;
                    this.player.direction = -1; // Face left
                    moved = true;
                    break;
                case 'ArrowRight':
                case 'd':
                case 'D':
                    this.player.vx += this.player.speed;
                    this.player.direction = 1; // Face right
                    moved = true;
                    break;
            }
            
            // Clamp velocity to max speed
            if (Math.abs(this.player.vx) > this.player.maxSpeed) {
                this.player.vx = Math.sign(this.player.vx) * this.player.maxSpeed;
            }
            if (Math.abs(this.player.vy) > this.player.maxSpeed) {
                this.player.vy = Math.sign(this.player.vy) * this.player.maxSpeed;
            }
            
            // If player moved, prevent default
            if (moved) {
                event.preventDefault(); // Prevent page scrolling
            }
        },
        
        // =======================
        // COMBAT SYSTEM
        // =======================
        
        /**
         * Make soldiers shoot bullets at targets
         * Called periodically by the bullet timer
         */
        shootBullets() {
            // Only shoot during active gameplay
            if (this.gameState !== 'playing') return;
            
            this.soldiers.forEach(soldier => {
                // Choose random target (player or AI emu)
                const targets = [this.player, ...this.otherEmus];
                const target = targets[Math.floor(Math.random() * targets.length)];
                
                // Calculate direction vector to target
                const dx = target.x - soldier.x;
                const dy = target.y - soldier.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                // Normalize direction and set bullet speed (increases with difficulty)
                const speed = 3 + (this.difficulty * 0.2);
                const vx = (dx / distance) * speed;
                const vy = (dy / distance) * speed;
                
                // Create new bullet
                this.bullets.push({
                    id: Date.now() + Math.random(), // Unique ID
                    x: soldier.x + 15,              // Start near soldier center
                    y: soldier.y + 15,
                    vx: vx,                         // X velocity
                    vy: vy                          // Y velocity
                });
            });
        },
        
        // =======================
        // COLLISION DETECTION
        // =======================
        
        /**
         * Check for collisions between game objects
         * Handles crop destruction and bullet hits
         */
        checkCollisions() {
            const currentTime = Date.now();
            
            // Check player collision with crops
            this.crops.forEach(crop => {
                if (!crop.destroyed && this.isColliding(this.player, crop, 30)) {
                    crop.destroyed = true;
                    this.cropsDestroyed++;
                    
                    // Combo system - if destroying crops quickly, increase multiplier
                    if (currentTime - this.lastCropTime < 2000) {
                        this.comboMultiplier = Math.min(this.comboMultiplier + 0.5, 5);
                    } else {
                        this.comboMultiplier = 1;
                    }
                    this.lastCropTime = currentTime;
                    
                    // Score with combo multiplier and difficulty bonus
                    const points = Math.floor(10 * this.comboMultiplier * (1 + this.difficulty * 0.1));
                    this.score += points;
                }
            });
            
            // Check player collision with bullets
            this.bullets = this.bullets.filter((bullet, bulletIndex) => {
                if (this.isColliding(this.player, bullet, 20)) {
                    this.lives--;
                    
                    // Visual feedback for getting hit
                    this.player.moving = true;
                    setTimeout(() => {
                        this.player.moving = false;
                    }, 500);
                    
                    return false; // Remove this bullet
                }
                return true; // Keep this bullet
            });
        },
        
        /**
         * Check if two objects are colliding
         * Uses distance-based collision detection
         * 
         * @param {Object} obj1 - First object with x, y properties
         * @param {Object} obj2 - Second object with x, y properties
         * @param {number} threshold - Collision distance threshold
         * @returns {boolean} True if objects are colliding
         */
        isColliding(obj1, obj2, threshold = 25) {
            const dx = obj1.x - obj2.x;
            const dy = obj1.y - obj2.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            return distance < threshold;
        },
        
        // =======================
        // AI BEHAVIOR
        // =======================
        
        /**
         * Move AI-controlled emus randomly
         * Provides distraction for the player and adds life to the game
         */
        moveOtherEmus() {
            this.otherEmus.forEach(emu => {
                // 10% chance to move each frame (creates natural, sporadic movement)
                if (Math.random() < 0.1) {
                    const direction = Math.random() * Math.PI * 2; // Random direction
                    const speed = 2;
                    
                    // Move in the chosen direction
                    emu.x += Math.cos(direction) * speed;
                    emu.y += Math.sin(direction) * speed;
                    
                    // Keep emus within arena bounds
                    emu.x = Math.max(0, Math.min(this.arenaWidth - 30, emu.x));
                    emu.y = Math.max(0, Math.min(this.arenaHeight - 30, emu.y));
                }
            });
        },
        
        // =======================
        // GAME END HANDLING
        // =======================
        
        /**
         * Handle game end - save stats and submit to leaderboard
         * ENDLESS MODE - only game over, no victory
         */
        handleGameEnd() {
            // Calculate time played in seconds
            const timePlayed = this.gameStartTime ? Math.floor((Date.now() - this.gameStartTime) / 1000) : 0;
            
            // Save stats to localStorage
            if (window.StorageManager) {
                const stats = {
                    gamesPlayed: 1,
                    gamesWon: 0,  // No wins in endless mode
                    gamesLost: 1,
                    score: this.score,
                    cropsDestroyed: this.cropsDestroyed,
                    timePlayed: timePlayed
                };
                
                window.StorageManager.savePlayerStats(stats);
                console.log('💾 Player stats saved to localStorage');
                console.log('📊 Final Score:', this.score, 'Crops:', this.cropsDestroyed, 'Time:', timePlayed + 's');
            }
            
            // Always submit to leaderboard (endless mode - all games count)
            console.log('🎮 Game Over - Name:', this.playerName || 'Anonymous', 'Score:', this.score);
            
            if (window.FirestoreManager) {
                console.log('✅ Submitting to leaderboard...');
                
                // Use player name or "Anonymous Emu" if no name provided
                const displayName = this.playerName || 'Anonymous Emu';
                
                const scoreData = {
                    playerName: displayName,
                    score: this.score,
                    cropsDestroyed: this.cropsDestroyed,
                    timePlayed: timePlayed
                };
                
                window.FirestoreManager.submitScore(scoreData)
                    .then(success => {
                        if (success) {
                            console.log('🏆 Score submitted to global leaderboard!');
                            console.log('📊 Global games played incremented');
                            console.log('📝 Leaderboard entry:', scoreData);
                        } else {
                            console.error('❌ Score submission failed');
                        }
                    })
                    .catch(error => {
                        console.error('❌ Error submitting score:', error);
                    });
            } else {
                console.error('❌ FirestoreManager not available');
            }
        },
        
        /**
         * Save player name to preferences
         */
        savePlayerName() {
            if (window.StorageManager && this.playerName) {
                const prefs = window.StorageManager.getPreferences();
                prefs.username = this.playerName;
                window.StorageManager.savePreferences(prefs);
                console.log('👤 Player name saved:', this.playerName);
            }
        },
        
        // =======================
        // GAME RESET
        // =======================
        
        /**
         * Reset the game to initial state
         * Called when player wants to play again
         */
        resetGame() {
            this.stopGameLoop();
            this.gameState = 'instructions';
            this.setupGame();
        }
    };
}

