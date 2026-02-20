# Pacman Game

A simple, web-based Pacman game built with HTML5 Canvas and vanilla JavaScript.

## Features

- **Classic Pacman gameplay**: Navigate through a maze, collect dots, and avoid ghosts
- **Smooth controls**: Use arrow keys to control Pacman
- **Multiple ghosts**: Three ghosts with AI that chase and patrol
- **Score system**: Earn points by collecting dots
- **Lives system**: Start with 3 lives
- **Win/Lose conditions**: Win by collecting all dots, lose by running out of lives
- **Modern UI**: Beautiful, responsive design with smooth animations

## How to Play

1. Open `index.html` in a web browser
2. Click "Start Game" to begin
3. Use **Arrow Keys** to move Pacman:
   - ↑ Up
   - ↓ Down
   - ← Left
   - → Right
4. Collect all the golden dots to win
5. Avoid the ghosts or you'll lose a life
6. Game ends when you run out of lives or collect all dots

## Game Mechanics

- **Pacman**: Moves smoothly through the maze, animated mouth that opens and closes
- **Ghosts**: Three ghosts (red, cyan, magenta) with AI that:
  - Sometimes chase Pacman
  - Sometimes move randomly
  - Avoid walls and navigate the maze
- **Dots**: Collect dots for 10 points each
- **Lives**: Start with 3 lives, lose one when caught by a ghost
- **Maze**: Classic Pacman-style maze with walls and paths

## Project Structure

```
Test-Pacman/
├── index.html      # Main HTML file with game structure
├── styles.css      # Styling and layout
├── game.js         # Main game engine and maze logic
├── pacman.js       # Pacman character class
├── ghost.js        # Ghost AI class
└── README.md       # This file
```

## Technical Details

- **Canvas-based rendering**: Uses HTML5 Canvas for game graphics
- **Object-oriented design**: Separate classes for Pacman, Ghosts, Maze, and Game
- **Game loop**: Uses `requestAnimationFrame` for smooth 60fps gameplay
- **Collision detection**: Grid-based collision for walls and entity collisions
- **No dependencies**: Pure vanilla JavaScript, HTML, and CSS

## Browser Compatibility

Works in all modern browsers that support:
- HTML5 Canvas
- ES6 Classes
- `requestAnimationFrame`

## Future Enhancements

Potential features to add:
- Power pellets (make ghosts vulnerable)
- Different difficulty levels
- High score tracking (localStorage)
- Sound effects and background music
- More complex ghost AI behaviors
- Mobile touch controls

## License

Free to use and modify for personal or educational purposes.
