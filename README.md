# CYBERPUNK ARCADE HUB

A modern, retro-inspired web arcade featuring 51+ classic and original mini-games, built with HTML5, JavaScript, and CSS. Designed for instant play, pixel-perfect visuals, and extensibility.

---

## 🚀 Features
- **51+ Games**: Snake, Pong, Tetris, Platformers, Puzzle, Action, and more
- **Difficulty Selector**: Play at Normal, Fast, or Insane speeds
- **Neon UI**: Cyberpunk-inspired visuals and responsive design
- **One-Click Play**: No installs, no dependencies—just open in your browser
- **Modular Game Registry**: Easily add or modify games
- **Robust Cleanup**: No memory leaks or input bugs when switching games

---

## 🕹️ Getting Started

### 1. Clone the Repository
```sh
git clone <https://github.com/iamvk09/retro-arcade>
cd retro-arcade
```

### 2. Run a Local Server
> **Required:** Some browsers block local file access for `canvas` and `audio`. Use a local server.

#### Python 3.x
```sh
python -m http.server 8000
```
Then open [http://localhost:8000](http://localhost:8000) in your browser.

#### Node.js (http-server)
```sh
npm install -g http-server
http-server -p 8000
```

---

## 📁 Project Structure

```
retro-arcade/
├── index.html        # Main HTML entry point
├── script.js         # All game and UI logic
├── style.css         # Neon cyberpunk styles
└── README.md         # This file
```

---

## 🛠️ Adding or Modifying Games
- All games are registered in `script.js` using `registerGame(id, name, icon, controls, startFn)`.
- Each game is self-contained and returns a cleanup function for robust switching.
- To add a new game:
  1. Implement your game logic as a function.
  2. Register it with a unique ID and metadata.
  3. Update the grid if needed.

---

## 🎨 Customization
- **Themes:** Edit `style.css` for color and layout tweaks.
- **Grid Size:** Change the number of slots in `initGrid()` in `script.js`.
- **Game Canvas:** Default is 800x600px, adjustable in `index.html`.

---

## 🧩 Dependencies
- **None required.** Pure HTML, CSS, and JavaScript.
- Fonts: [VT323](https://fonts.google.com/specimen/VT323) via Google Fonts.

---

## 📝 License
MIT License. See [LICENSE](LICENSE) for details.

---

## 👾 Credits
- Inspired by classic arcade games and the cyberpunk aesthetic.
- All code, art, and design by project contributors.

---

## 💡 Tips
- For best experience, use Chrome, Edge, or Firefox (latest versions).
- Mobile support is experimental—desktop recommended.
- To reset a game, use the RESTART button or close/reopen the modal.

---

## 📣 Contributing
Pull requests and suggestions are welcome! Please open an issue for bugs or feature requests.
