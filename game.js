// Maze definition (1 = wall, 0 = path, 2 = dot)
const MAZE_LAYOUT = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,2,1,1,2,1,2,1,1,2,1,1,1,2,1],
    [1,2,1,0,1,2,1,1,2,1,2,1,1,2,1,0,1,2,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,2,1,2,1,1,1,2,1,2,1,1,1,2,1],
    [1,2,2,2,2,2,1,2,2,1,2,2,1,2,2,2,2,2,1],
    [1,1,1,1,1,2,1,1,0,1,0,1,1,2,1,1,1,1,1],
    [0,0,0,0,1,2,1,0,0,0,0,0,1,2,1,0,0,0,0],
    [1,1,1,1,1,2,1,0,1,1,1,0,1,2,1,1,1,1,1],
    [0,0,0,0,0,2,0,0,1,0,1,0,0,2,0,0,0,0,0],
    [1,1,1,1,1,2,1,0,1,1,1,0,1,2,1,1,1,1,1],
    [0,0,0,0,1,2,1,0,0,0,0,0,1,2,1,0,0,0,0],
    [1,1,1,1,1,2,1,0,1,1,1,0,1,2,1,1,1,1,1],
    [1,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,2,1,1,2,1,2,1,1,2,1,1,1,2,1],
    [1,2,2,2,1,2,2,2,2,0,2,2,2,2,1,2,2,2,1],
    [1,1,2,1,1,2,1,2,1,1,1,2,1,2,1,1,2,1,1],
    [1,2,2,2,2,2,1,2,2,1,2,2,1,2,2,2,2,2,1],
    [1,2,1,1,1,1,1,1,2,1,2,1,1,1,1,1,1,2,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

class Maze {
    constructor(layout, tileSize) {
        this.layout = layout;
        this.tileSize = tileSize;
        this.dots = [];
        this.totalDots = 0;
        
        // Initialize dots
        for (let y = 0; y < layout.length; y++) {
            for (let x = 0; x < layout[y].length; x++) {
                if (layout[y][x] === 2) {
                    this.dots.push({ x, y, collected: false });
                    this.totalDots++;
                }
            }
        }
    }

    isWall(x, y) {
        if (y < 0 || y >= this.layout.length || x < 0 || x >= this.layout[0].length) {
            return true;
        }
        return this.layout[y][x] === 1;
    }

    collectDot(x, y) {
        const dot = this.dots.find(d => 
            d.x === x && d.y === y && !d.collected
        );
        if (dot) {
            dot.collected = true;
            return true;
        }
        return false;
    }

    getRemainingDots() {
        return this.dots.filter(d => !d.collected).length;
    }

    draw(ctx) {
        // Draw walls
        ctx.fillStyle = '#1a237e';
        for (let y = 0; y < this.layout.length; y++) {
            for (let x = 0; x < this.layout[y].length; x++) {
                if (this.layout[y][x] === 1) {
                    ctx.fillRect(x * this.tileSize, y * this.tileSize, this.tileSize, this.tileSize);
                }
            }
        }

        // Draw dots
        ctx.fillStyle = '#ffd700';
        this.dots.forEach(dot => {
            if (!dot.collected) {
                ctx.beginPath();
                ctx.arc(
                    dot.x * this.tileSize + this.tileSize / 2,
                    dot.y * this.tileSize + this.tileSize / 2,
                    3,
                    0,
                    2 * Math.PI
                );
                ctx.fill();
            }
        });
    }
}

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        if (!this.canvas) {
            console.error('Canvas element not found!');
            return;
        }
        
        this.ctx = this.canvas.getContext('2d');
        this.tileSize = 25;
        this.canvas.width = MAZE_LAYOUT[0].length * this.tileSize;
        this.canvas.height = MAZE_LAYOUT.length * this.tileSize;
        
        this.maze = new Maze(MAZE_LAYOUT, this.tileSize);
        // Pacman starts at row 15, column 1 (valid path position)
        this.pacman = new Pacman(1 * this.tileSize, 15 * this.tileSize, this.tileSize);
        // Ghosts start in the center area (row 10) - columns 0, 2, 4, 6, 7, 9, 11, 12 are valid paths
        this.ghosts = [
            new Ghost(0 * this.tileSize, 10 * this.tileSize, this.tileSize, '#ff0000'),
            new Ghost(2 * this.tileSize, 10 * this.tileSize, this.tileSize, '#00ffff'),
            new Ghost(4 * this.tileSize, 10 * this.tileSize, this.tileSize, '#ff00ff')
        ];
        
        this.score = 0;
        this.lives = 3;
        this.gameState = 'start'; // 'start', 'playing', 'gameOver', 'win'
        this.animationId = null;
        this.frameCount = 0;
        
        this.setupEventListeners();
        this.updateUI();
        // Draw initial state
        this.draw();
    }

    setupEventListeners() {
        // Store reference to 'this' for event handlers
        const game = this;
        
        // Keyboard controls - listen on document (works even if canvas doesn't have focus)
        const handleKeyDown = (e) => {
            if (game.gameState !== 'playing') {
                return;
            }
            
            switch(e.key) {
                case 'ArrowUp':
                    e.preventDefault();
                    e.stopPropagation();
                    game.pacman.setDirection(0, -1);
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    e.stopPropagation();
                    game.pacman.setDirection(0, 1);
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    e.stopPropagation();
                    game.pacman.setDirection(-1, 0);
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    e.stopPropagation();
                    game.pacman.setDirection(1, 0);
                    break;
            }
        };
        
        // Listen on window to catch all keyboard events
        window.addEventListener('keydown', handleKeyDown, true);
        document.addEventListener('keydown', handleKeyDown, true);
        this.canvas.addEventListener('keydown', handleKeyDown, true);

        // Start button
        const startButton = document.getElementById('startButton');
        if (startButton) {
            startButton.addEventListener('click', function(e) {
                e.preventDefault();
                console.log('Start button clicked');
                game.startGame();
            });
        } else {
            console.error('Start button not found!');
        }

        // Restart button
        const restartButton = document.getElementById('restartButton');
        if (restartButton) {
            restartButton.addEventListener('click', function(e) {
                e.preventDefault();
                game.resetGame();
                game.startGame();
            });
        }
    }

    startGame() {
        this.gameState = 'playing';
        const startScreen = document.getElementById('startScreen');
        const gameOverScreen = document.getElementById('gameOverScreen');
        
        if (startScreen) {
            startScreen.classList.add('hidden');
        }
        if (gameOverScreen) {
            gameOverScreen.classList.add('hidden');
        }
        
        // Initialize ghost directions so they start moving
        this.ghosts.forEach((ghost, index) => {
            // Reset to valid starting positions
            const startPositions = [
                { x: 0, y: 10 },
                { x: 2, y: 10 },
                { x: 4, y: 10 }
            ];
            ghost.x = startPositions[index].x * this.tileSize;
            ghost.y = startPositions[index].y * this.tileSize;
            ghost.chooseDirection(this.maze, this.pacman);
            // Ensure they have a valid direction
            if (ghost.direction.x === 0 && ghost.direction.y === 0) {
                // Force a direction if none chosen - try right, left, up, down
                const directions = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: -1 }, { x: 0, y: 1 }];
                for (const dir of directions) {
                    const gridX = Math.round(ghost.x / this.tileSize) + dir.x;
                    const gridY = Math.round(ghost.y / this.tileSize) + dir.y;
                    if (!this.maze.isWall(gridX, gridY)) {
                        ghost.direction = dir;
                        break;
                    }
                }
            }
        });
        
        // Focus canvas to ensure keyboard events work
        // Also click on canvas to ensure it receives focus
        this.canvas.focus();
        // Make canvas clickable to focus it
        this.canvas.style.cursor = 'pointer';
        this.canvas.addEventListener('click', () => {
            this.canvas.focus();
        });
        
        // Cancel any existing animation loop
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        // Start the game loop
        this.frameCount = 0;
        this.gameLoop();
    }

    resetGame() {
        this.score = 0;
        this.lives = 3;
        this.maze = new Maze(MAZE_LAYOUT, this.tileSize);
        this.pacman.reset(1 * this.tileSize, 15 * this.tileSize);
        const ghostStartPositions = [
            { x: 0, y: 10 },
            { x: 2, y: 10 },
            { x: 4, y: 10 }
        ];
        this.ghosts.forEach((ghost, index) => {
            ghost.reset(ghostStartPositions[index].x * this.tileSize, ghostStartPositions[index].y * this.tileSize);
        });
        this.updateUI();
    }

    checkCollisions() {
        const pacmanGrid = this.pacman.getGridPosition();
        
        // Check dot collection
        if (this.maze.collectDot(pacmanGrid.x, pacmanGrid.y)) {
            this.score += 10;
            this.updateUI();
            
            // Check win condition
            if (this.maze.getRemainingDots() === 0) {
                this.gameState = 'win';
                this.endGame('You Win!');
            }
        }
        
        // Check ghost collisions
        for (const ghost of this.ghosts) {
            const ghostGrid = ghost.getGridPosition();
            const distance = Math.sqrt(
                Math.pow(this.pacman.x - ghost.x, 2) + 
                Math.pow(this.pacman.y - ghost.y, 2)
            );
            
            if (distance < this.tileSize * 0.8) {
                this.lives--;
                this.updateUI();
                
                if (this.lives <= 0) {
                    this.gameState = 'gameOver';
                    this.endGame('Game Over');
                } else {
                    // Reset positions
                    this.pacman.reset(1 * this.tileSize, 15 * this.tileSize);
                    const ghostStartPositions = [
                        { x: 0, y: 10 },
                        { x: 2, y: 10 },
                        { x: 4, y: 10 }
                    ];
                    this.ghosts.forEach((ghost, index) => {
                        ghost.reset(ghostStartPositions[index].x * this.tileSize, ghostStartPositions[index].y * this.tileSize);
                    });
                }
            }
        }
    }

    endGame(title) {
        this.gameState = 'gameOver';
        document.getElementById('gameOverTitle').textContent = title;
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('gameOverScreen').classList.remove('hidden');
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }

    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('lives').textContent = this.lives;
    }

    update() {
        if (this.gameState !== 'playing') return;
        
        this.pacman.update(this.maze);
        this.ghosts.forEach(ghost => {
            ghost.update(this.maze, this.pacman);
        });
        this.checkCollisions();
    }

    draw() {
        // Clear canvas
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw maze
        this.maze.draw(this.ctx);
        
        // Draw Pacman
        this.pacman.draw(this.ctx);
        
        // Draw ghosts
        this.ghosts.forEach(ghost => ghost.draw(this.ctx));
    }

    gameLoop() {
        if (this.gameState !== 'playing') {
            return;
        }
        
        try {
            this.frameCount++;
            this.update();
            this.draw();
            
            // Schedule next frame - use arrow function to preserve 'this'
            const self = this;
            this.animationId = requestAnimationFrame(function() {
                self.gameLoop();
            });
        } catch (error) {
            console.error('Error in game loop:', error);
            console.error(error.stack);
            this.gameState = 'gameOver';
            this.endGame('Game Error');
        }
    }
}

// Initialize game when page loads
let gameInstance = null;
window.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing game...');
    try {
        gameInstance = new Game();
        window.gameInstance = gameInstance; // Make available globally for debugging
        console.log('Game initialized successfully');
    } catch (error) {
        console.error('Error initializing game:', error);
    }
});
