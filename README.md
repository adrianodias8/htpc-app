# HTPC Launcher

A fullscreen macOS Electron application designed for Home Theater PC setups, providing a beautiful 10-foot interface for launching applications from your couch.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Platform](https://img.shields.io/badge/platform-macOS-lightgrey.svg)
![License](https://img.shields.io/badge/license-ISC-green.svg)

## 🎯 Features

- **Fullscreen TV-Optimized Interface**: Clean, grid-based launcher designed for large displays
- **Keyboard/Remote Navigation**: Arrow keys for navigation, perfect for media center remotes
- **Native App Icons**: Automatically extracts and displays actual application icons from macOS apps
- **Persistent Configuration**: Saves your app selection across sessions using localStorage
- **Simple App Management**: Add apps from your Applications folder or remove unwanted shortcuts
- **Quick Actions**: Minimize to desktop, quit, or launch apps with keyboard shortcuts

## 🎮 Controls

| Key | Action |
|-----|--------|
| **Arrow Keys** | Navigate between app tiles |
| **Enter** | Launch selected app or open "Add App" dialog |
| **Delete/Backspace** | Remove the selected app from launcher |
| **M** | Minimize to desktop |
| **Esc** | Quit application |

## 🚀 Quick Start

### Prerequisites

- macOS (required for app launching and icon extraction)
- Node.js (v16 or higher recommended)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/adrianodias8/htpc-app.git
   cd htpc-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the application**
   ```bash
   npm start
   ```

## 📦 Building

To create a distributable macOS application:

```bash
npm run build
```

The built application will be available in the `dist/` directory as a `.zip` file.

## 🏗️ Project Structure

```
htpc-app/
├── main.js           # Electron main process - app lifecycle & IPC handlers
├── renderer.js       # Frontend logic - UI rendering & keyboard navigation
├── preload.js        # Electron preload script - secure IPC bridge
├── index.html        # Main UI structure
├── styles.css        # Styling for the grid launcher interface
├── package.json      # Project configuration & dependencies
├── Dockerfile        # Docker container configuration (optional)
└── docker-compose.yml # Docker Compose setup (optional)
```

## 🛠️ Technical Details

### Architecture

- **Framework**: Electron 33.0.0
- **Security**: Context isolation enabled, sandboxing disabled for filesystem access
- **Icon Extraction**: Uses macOS native tools (`PlistBuddy`, `sips`) to extract app icons
- **Storage**: localStorage for persistence

### Key Components

#### Main Process (`main.js`)
- Handles window creation and fullscreen setup
- IPC handlers for:
  - Launching macOS applications via `open -a` command
  - Scanning `/Applications` directory
  - Extracting and converting `.icns` icons to base64 PNG
  - App quit and minimize functionality

#### Renderer Process (`renderer.js`)
- Grid-based UI rendering
- Keyboard navigation logic
- App selection modal with searchable list
- Persistent app configuration management

#### Icon Extraction
The app uses a multi-step process to extract native macOS icons:
1. Reads `Info.plist` to find icon filename
2. Locates `.icns` file in app bundle
3. Converts to PNG using `sips` command
4. Encodes as base64 for display

## 🐳 Docker Support

While this is a macOS-specific application, Docker configurations are included for development environments:

```bash
docker-compose up
```

> **Note**: The Docker setup is primarily for development purposes. The app launching features require macOS.

## 🎨 Customization

### Adding Default Apps

Edit the `defaultApps` array in `renderer.js`:

```javascript
const defaultApps = [
    { name: 'Safari', icon: '🌐' },
    { name: 'Netflix', icon: '📺' }
];
```

### Styling

Modify `styles.css` to customize:
- Grid layout and tile sizes
- Colors and themes
- Animations and hover effects
- Hint bar appearance

## 🐛 Troubleshooting

### App won't launch
- Ensure the app name matches exactly as it appears in `/Applications`
- Check that you have permission to launch the application

### Icons not showing
- Verify the app has an icon in its bundle
- Check console for icon extraction errors
- Falls back to 📱 emoji if extraction fails

### Fullscreen issues
- The app launches in fullscreen by default
- Use **M** to minimize or **Esc** to quit

## 📝 Development

### Running in Development Mode

```bash
npm start
```

### Error Handling

The application includes comprehensive error handling:
- Uncaught exceptions are logged
- Failed app launches display error alerts
- Icon extraction failures fall back to emoji icons

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

ISC License

## 🙏 Acknowledgments

Built with Electron for the ultimate HTPC experience on macOS.

---

**Made for the couch 🛋️**
