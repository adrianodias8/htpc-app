const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');

process.on('uncaughtException', (error) => {
  console.error('Critical Error:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Critical Error:', error);
  // Don't quit immediately, maybe show a dialog if possible, to let user see error
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection:', reason);
});

function createWindow() {
  const win = new BrowserWindow({
    fullscreen: true,
    backgroundColor: '#000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false  // Disabled for file system icon access (local HTPC app)
    }
  });

  win.loadFile('index.html');

  // Handle 'Go to Desktop' by minimizing
  ipcMain.handle('minimize-app', () => {
    win.minimize();
  });
}

// IPC Handlers
ipcMain.handle('launch-app', async (event, appName) => {
  return new Promise((resolve, reject) => {
    // Sanitize appName to prevent command injection is tricky with open -a, 
    // but basic check ensuring it's not empty. 
    // For a real production app, more strict validation is needed.
    if (!appName || typeof appName !== 'string') {
      return reject(new Error('Invalid app name'));
    }

    // Using macOS 'open -a' command
    exec(`open -a "${appName.replace(/"/g, '\\"')}"`, (error) => {
      if (error) {
        console.error(`Failed to launch ${appName}:`, error);
        reject(error.message);
      } else {
        resolve(`Launched ${appName}`);
      }
    });
  });
});

ipcMain.handle('open-url', async (event, url) => {
  if (!url || !url.startsWith('http')) {
    throw new Error('Invalid URL');
  }
  await shell.openExternal(url);
});

ipcMain.handle('get-apps', async () => {
  try {
    const appsDir = '/Applications';
    const files = await fs.promises.readdir(appsDir);
    // Filter for .app directories
    return files.filter(file => file.endsWith('.app')).map(file => {
      return {
        name: file.replace('.app', ''),
        path: path.join(appsDir, file)
      };
    });
  } catch (error) {
    console.error('Failed to list apps:', error);
    return [];
  }
});

// Native icon extraction using shell commands (avoids Electron crashes)
ipcMain.handle('get-icon', async (event, appPath) => {
  try {
    // Validate input
    if (!appPath || typeof appPath !== 'string' || !appPath.endsWith('.app')) {
      console.error('Invalid app path:', appPath);
      return null;
    }

    // Check if app exists
    try {
      await fs.promises.access(appPath);
    } catch (e) {
      console.error(`App does not exist: ${appPath}`);
      return null;
    }

    const plistPath = path.join(appPath, 'Contents', 'Info.plist');

    // Get icon filename from Info.plist
    const iconName = await new Promise((resolve, reject) => {
      exec(`/usr/libexec/PlistBuddy -c "Print :CFBundleIconFile" "${plistPath}"`, (error, stdout) => {
        if (error) {
          resolve(null); // No icon in plist
        } else {
          let name = stdout.trim();
          // Add .icns extension if missing
          if (!name.endsWith('.icns')) {
            name += '.icns';
          }
          resolve(name);
        }
      });
    });

    if (!iconName) {
      console.log(`No icon found in plist for ${appPath}`);
      return null;
    }

    const icnsPath = path.join(appPath, 'Contents', 'Resources', iconName);

    // Check if icon file exists
    try {
      await fs.promises.access(icnsPath);
    } catch (e) {
      console.error(`Icon file not found: ${icnsPath}`);
      return null;
    }

    // Create temp file path for PNG conversion
    const tmpDir = require('os').tmpdir();
    const tmpPng = path.join(tmpDir, `icon-${Date.now()}.png`);

    // Convert .icns to PNG using sips
    await new Promise((resolve, reject) => {
      exec(`sips -s format png "${icnsPath}" --out "${tmpPng}" --resampleWidth 128 2>/dev/null`, (error) => {
        if (error) {
          reject(error);
        } else {
          resolve();
        }
      });
    });

    // Read PNG and convert to base64
    const pngData = await fs.promises.readFile(tmpPng);
    const base64 = `data:image/png;base64,${pngData.toString('base64')}`;

    // Clean up temp file
    try {
      await fs.promises.unlink(tmpPng);
    } catch (e) {
      // Ignore cleanup errors
    }

    return base64;
  } catch (error) {
    console.error(`Failed to extract icon for ${appPath}:`, error);
    return null;
  }
});

ipcMain.handle('quit-app', () => {
  app.quit();
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
