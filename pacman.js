class Pacman {
    constructor(x, y, tileSize) {
        this.x = x;
        this.y = y;
        this.tileSize = tileSize;
        this.radius = tileSize / 2 - 2;
        this.speed = 2;
        this.direction = { x: 0, y: 0 };
        this.nextDirection = { x: 0, y: 0 };
        this.mouthOpen = true;
        this.mouthAngle = 0.3; // Mouth opening angle
        this.animationFrame = 0;
    }

    update(maze) {
        // Try to change direction if there's a next direction queued
        if (this.nextDirection.x !== 0 || this.nextDirection.y !== 0) {
            // Check if we can move in the next direction
            const currentGridX = Math.round(this.x / this.tileSize);
            const currentGridY = Math.round(this.y / this.tileSize);
            const nextGridX = currentGridX + this.nextDirection.x;
            const nextGridY = currentGridY + this.nextDirection.y;
            
            // If we're stopped or can change direction immediately, do it
            if ((this.direction.x === 0 && this.direction.y === 0) || 
                !maze.isWall(nextGridX, nextGridY)) {
                this.direction = { ...this.nextDirection };
                this.nextDirection = { x: 0, y: 0 };
            }
        }

        // Move in current direction
        if (this.direction.x !== 0 || this.direction.y !== 0) {
            const nextX = this.x + this.direction.x * this.speed;
            const nextY = this.y + this.direction.y * this.speed;
            const gridX = Math.round(nextX / this.tileSize);
            const gridY = Math.round(nextY / this.tileSize);
            
            if (!maze.isWall(gridX, gridY)) {
                this.x = nextX;
                this.y = nextY;
            } else {
                // Stop if hitting a wall
                this.direction = { x: 0, y: 0 };
            }
        }

        // Animate mouth
        this.animationFrame++;
        if (this.animationFrame % 10 === 0) {
            this.mouthOpen = !this.mouthOpen;
        }
    }

    setDirection(dx, dy) {
        this.nextDirection = { x: dx, y: dy };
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
        
        // Rotate based on direction
        let rotation = 0;
        if (this.direction.x === 1) rotation = 0; // Right
        else if (this.direction.x === -1) rotation = Math.PI; // Left
        else if (this.direction.y === -1) rotation = -Math.PI / 2; // Up
        else if (this.direction.y === 1) rotation = Math.PI / 2; // Down
        
        ctx.rotate(rotation);
        
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        
        if (this.mouthOpen && (this.direction.x !== 0 || this.direction.y !== 0)) {
            // Draw Pacman with open mouth
            ctx.arc(0, 0, this.radius, this.mouthAngle, 2 * Math.PI - this.mouthAngle);
            ctx.lineTo(0, 0);
        } else {
            // Draw full circle when stopped or mouth closed
            ctx.arc(0, 0, this.radius, 0, 2 * Math.PI);
        }
        
        ctx.fill();
        ctx.restore();
    }

    reset(x, y) {
        this.x = x;
        this.y = y;
        this.direction = { x: 0, y: 0 };
        this.nextDirection = { x: 0, y: 0 };
    }
}
