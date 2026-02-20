class Ghost {
    constructor(x, y, tileSize, color) {
        this.x = x;
        this.y = y;
        this.tileSize = tileSize;
        this.radius = tileSize / 2 - 2;
        this.speed = 1.5;
        this.direction = { x: 0, y: 0 };
        this.color = color;
        this.moveCounter = 0;
        this.moveInterval = 30; // Change direction every N frames
    }

    update(maze, pacman) {
        this.moveCounter++;
        
        // Change direction periodically or when hitting a wall or if no direction set
        if (this.moveCounter >= this.moveInterval || 
            (this.direction.x === 0 && this.direction.y === 0) ||
            this.isAtIntersection(maze)) {
            this.chooseDirection(maze, pacman);
            this.moveCounter = 0;
        }
        
        // Ensure ghost has a direction
        if (this.direction.x === 0 && this.direction.y === 0) {
            this.chooseDirection(maze, pacman);
        }

        // Move in current direction
        const nextX = this.x + this.direction.x * this.speed;
        const nextY = this.y + this.direction.y * this.speed;
        const gridX = Math.round(nextX / this.tileSize);
        const gridY = Math.round(nextY / this.tileSize);
        
        if (!maze.isWall(gridX, gridY)) {
            this.x = nextX;
            this.y = nextY;
        } else {
            // Hit a wall, choose new direction
            this.chooseDirection(maze, pacman);
        }
    }

    isAtIntersection(maze) {
        const gridX = Math.round(this.x / this.tileSize);
        const gridY = Math.round(this.y / this.tileSize);
        
        // Check if we're at a grid position (not in between tiles)
        const alignedX = Math.abs(this.x - gridX * this.tileSize) < 2;
        const alignedY = Math.abs(this.y - gridY * this.tileSize) < 2;
        
        if (!alignedX || !alignedY) return false;
        
        // Count available directions
        const directions = [
            { x: 0, y: -1 }, // Up
            { x: 0, y: 1 },  // Down
            { x: -1, y: 0 }, // Left
            { x: 1, y: 0 }   // Right
        ];
        
        let availableDirections = 0;
        for (const dir of directions) {
            if (!maze.isWall(gridX + dir.x, gridY + dir.y)) {
                availableDirections++;
            }
        }
        
        return availableDirections > 2; // Intersection if more than 2 paths
    }

    chooseDirection(maze, pacman) {
        const gridX = Math.round(this.x / this.tileSize);
        const gridY = Math.round(this.y / this.tileSize);
        
        const directions = [
            { x: 0, y: -1 }, // Up
            { x: 0, y: 1 },  // Down
            { x: -1, y: 0 }, // Left
            { x: 1, y: 0 }   // Right
        ];
        
        // Filter out walls and reverse direction
        const validDirections = directions.filter(dir => {
            if (maze.isWall(gridX + dir.x, gridY + dir.y)) return false;
            // Don't go back the way we came
            if (dir.x === -this.direction.x && dir.y === -this.direction.y) return false;
            return true;
        });
        
        if (validDirections.length === 0) {
            // If no valid directions, try reverse, or pick any direction if we're stuck
            if (this.direction.x !== 0 || this.direction.y !== 0) {
                this.direction = { x: -this.direction.x, y: -this.direction.y };
            } else {
                // If we have no direction, try all directions including walls (emergency)
                const allDirections = [
                    { x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }
                ];
                for (const dir of allDirections) {
                    if (!maze.isWall(gridX + dir.x, gridY + dir.y)) {
                        this.direction = dir;
                        return;
                    }
                }
            }
            return;
        }
        
        // Simple AI: sometimes chase Pacman, sometimes random
        if (Math.random() < 0.6 && pacman) {
            // Try to move towards Pacman
            const pacmanGrid = pacman.getGridPosition();
            const dx = pacmanGrid.x - gridX;
            const dy = pacmanGrid.y - gridY;
            
            // Prefer direction that gets closer to Pacman
            const scoredDirections = validDirections.map(dir => ({
                dir,
                score: dir.x * dx + dir.y * dy
            }));
            
            scoredDirections.sort((a, b) => b.score - a.score);
            
            // Choose best direction, but sometimes pick randomly for unpredictability
            if (Math.random() < 0.7) {
                this.direction = scoredDirections[0].dir;
            } else {
                this.direction = validDirections[Math.floor(Math.random() * validDirections.length)];
            }
        } else {
            // Random direction
            this.direction = validDirections[Math.floor(Math.random() * validDirections.length)];
        }
    }

    getGridPosition() {
        return {
            x: Math.round(this.x / this.tileSize),
            y: Math.round(this.y / this.tileSize)
        };
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x + this.tileSize / 2, this.y + this.tileSize / 2);
        
        // Draw ghost body (rounded rectangle)
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, -this.radius / 2, this.radius, Math.PI, 0, false);
        ctx.rect(-this.radius, -this.radius / 2, this.radius * 2, this.radius * 1.5);
        ctx.fill();
        
        // Draw wavy bottom
        ctx.beginPath();
        const waveHeight = 3;
        const waveWidth = this.radius / 2;
        ctx.moveTo(-this.radius, this.radius);
        for (let i = -this.radius; i <= this.radius; i += waveWidth) {
            ctx.lineTo(i, this.radius + (i % (waveWidth * 2) < waveWidth ? 0 : waveHeight));
        }
        ctx.lineTo(this.radius, this.radius);
        ctx.fill();
        
        // Draw eyes
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(-this.radius / 3, -this.radius / 3, this.radius / 4, 0, 2 * Math.PI);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.radius / 3, -this.radius / 3, this.radius / 4, 0, 2 * Math.PI);
        ctx.fill();
        
        // Draw pupils
        ctx.fillStyle = '#000';
        const pupilOffset = this.radius / 6;
        ctx.beginPath();
        ctx.arc(-this.radius / 3 - pupilOffset, -this.radius / 3, this.radius / 8, 0, 2 * Math.PI);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.radius / 3 - pupilOffset, -this.radius / 3, this.radius / 8, 0, 2 * Math.PI);
        ctx.fill();
        
        ctx.restore();
    }

    reset(x, y) {
        this.x = x;
        this.y = y;
        this.direction = { x: 0, y: 0 };
        this.moveCounter = 0;
    }
}
