const { app, BrowserWindow, ipcMain, Notification } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');
const isDev = process.env.NODE_ENV === 'development';

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1100,
        minHeight: 700,
        frame: false,
        transparent: true,
        // Иконка: в билде она лежит в корне или dist, в деве в public
        icon: isDev
            ? path.join(__dirname, '../../public/icon.png')
            : path.join(__dirname, '../renderer/icon.png'), // В асар архиве пути могут смещаться
        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs'),
            contextIsolation: true,
            nodeIntegration: false,
        },
        titleBarStyle: 'hidden',
        backgroundColor: '#00000000',
        show: false
    });

    // ВАЖНО: Исправляем путь к index.html для сборки
    if (isDev) {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    } else {
        // В EXE файлы лежат в папке resources/app.asar/dist/
        const indexPath = path.join(__dirname, '../../dist/index.html');
        mainWindow.loadFile(indexPath);

        // Включаем DevTools для отладки "пустого окна", если нужно
        mainWindow.webContents.on('before-input-event', (event, input) => {
            if (input.control && input.shift && input.key.toLowerCase() === 'i') {
                mainWindow.webContents.openDevTools();
            }
        });
    }

    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        // ПРОВЕРКА ОБНОВЛЕНИЙ
        autoUpdater.checkForUpdatesAndNotify();
    });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('show-notification', (event, { title, body }) => {
    new Notification({ title, body }).show();
});

ipcMain.on('window-minimize', () => mainWindow.minimize());
ipcMain.on('window-maximize', () => {
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
});
ipcMain.on('window-close', () => mainWindow.close());

app.setAppUserModelId('com.zadachnik.app');
