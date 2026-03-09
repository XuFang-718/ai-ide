const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs').promises;

let mainWindow = null;

function createWindow() {
  // 防止创建多个窗口
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.focus();
    return;
  }

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#1e1e1e',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.once('ready-to-show', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.show();
    }
  });

  const isDev = process.env.VITE_DEV_SERVER_URL;
  
  if (isDev) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    // 开发者工具默认关闭，需要时可以手动打开 (Cmd+Option+I / Ctrl+Shift+I)
    // mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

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

// 读取目录结构
async function readDirectoryTree(dirPath, depth = 0, maxDepth = 3) {
  if (depth > maxDepth) return [];
  
  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    const nodes = [];
    
    // 过滤掉隐藏文件和 node_modules
    const filtered = entries.filter(entry => {
      const name = entry.name;
      return !name.startsWith('.') && name !== 'node_modules' && name !== 'dist' && name !== 'dist-electron';
    });
    
    // 排序：文件夹在前，文件在后
    filtered.sort((a, b) => {
      if (a.isDirectory() && !b.isDirectory()) return -1;
      if (!a.isDirectory() && b.isDirectory()) return 1;
      return a.name.localeCompare(b.name);
    });
    
    for (const entry of filtered) {
      const fullPath = path.join(dirPath, entry.name);
      
      if (entry.isDirectory()) {
        const children = await readDirectoryTree(fullPath, depth + 1, maxDepth);
        nodes.push({
          name: entry.name,
          path: fullPath,
          type: 'directory',
          children
        });
      } else {
        nodes.push({
          name: entry.name,
          path: fullPath,
          type: 'file'
        });
      }
    }
    
    return nodes;
  } catch (error) {
    console.error('Error reading directory:', error);
    return [];
  }
}

// IPC Handlers
ipcMain.handle('open-file', async () => {
  if (!mainWindow) return null;
  
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: 'All Files', extensions: ['*'] },
      { name: 'JavaScript', extensions: ['js', 'jsx', 'mjs'] },
      { name: 'TypeScript', extensions: ['ts', 'tsx'] },
      { name: 'Python', extensions: ['py'] },
      { name: 'HTML', extensions: ['html', 'htm'] },
      { name: 'CSS', extensions: ['css', 'scss', 'sass'] }
    ]
  });
  
  if (!result.canceled && result.filePaths.length > 0) {
    const filePath = result.filePaths[0];
    const content = await fs.readFile(filePath, 'utf-8');
    const ext = path.extname(filePath).slice(1);
    
    return { 
      path: filePath, 
      content, 
      name: path.basename(filePath),
      language: getLanguageFromExt(ext)
    };
  }
  return null;
});

ipcMain.handle('open-folder', async (_, folderPath) => {
  if (!mainWindow) return null;
  
  let selectedPath = folderPath;
  
  // 如果没有提供路径，显示选择对话框
  if (!selectedPath) {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory']
    });
    
    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }
    
    selectedPath = result.filePaths[0];
  }
  
  // 验证路径是否存在
  try {
    const stats = await fs.stat(selectedPath);
    if (!stats.isDirectory()) {
      return null;
    }
    
    return {
      path: selectedPath,
      name: path.basename(selectedPath)
    };
  } catch (error) {
    console.error('Error opening folder:', error);
    return null;
  }
});

ipcMain.handle('read-directory', async (_, dirPath) => {
  try {
    const tree = await readDirectoryTree(dirPath);
    return tree;
  } catch (error) {
    console.error('Error reading directory tree:', error);
    return [];
  }
});

ipcMain.handle('read-file', async (_, filePath) => {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    const ext = path.extname(filePath).slice(1);
    
    return {
      path: filePath,
      content,
      name: path.basename(filePath),
      language: getLanguageFromExt(ext)
    };
  } catch (error) {
    console.error('Error reading file:', error);
    return null;
  }
});

ipcMain.handle('save-file', async (_, { path: filePath, content }) => {
  await fs.writeFile(filePath, content, 'utf-8');
  return true;
});

ipcMain.handle('save-file-as', async (_, content) => {
  if (!mainWindow) return null;
  
  const result = await dialog.showSaveDialog(mainWindow, {
    filters: [
      { name: 'All Files', extensions: ['*'] },
      { name: 'JavaScript', extensions: ['js'] },
      { name: 'TypeScript', extensions: ['ts'] },
      { name: 'Python', extensions: ['py'] }
    ]
  });
  
  if (!result.canceled && result.filePath) {
    await fs.writeFile(result.filePath, content, 'utf-8');
    return { path: result.filePath, name: path.basename(result.filePath) };
  }
  return null;
});

function getLanguageFromExt(ext) {
  const langMap = {
    js: 'javascript',
    jsx: 'javascript',
    ts: 'typescript',
    tsx: 'typescript',
    py: 'python',
    html: 'html',
    css: 'css',
    json: 'json',
    md: 'markdown'
  };
  return langMap[ext] || 'plaintext';
}
