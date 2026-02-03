---
name: electron-app-builder
description: Профессиональная разработка десктопных приложений на Electron с React, Firebase и системными уведомлениями. Используй когда нужно создать EXE приложение, desktop app, или приложение с облачной синхронизацией.
---

# Electron App Builder Skill

## Когда использовать
- Создание десктопных приложений (.exe)
- Приложения с системными уведомлениями
- Облачная синхронизация через Firebase
- Real-time приложения для нескольких пользователей

## Технологии

### Core Stack
```
Electron 28+       → Desktop runtime
React 18+          → UI framework  
Vite               → Build tool (fast HMR)
Tailwind CSS       → Styling
Firebase           → Backend (free tier)
electron-builder   → Packaging
```

## Инициализация проекта

### Шаг 1: Создание структуры
```bash
# Создать Vite + React проект
npm create vite@latest . -- --template react

# Установить Electron
npm install electron electron-builder --save-dev
npm install concurrently wait-on --save-dev

# Firebase
npm install firebase

# UI библиотеки
npm install @headlessui/react @heroicons/react
npm install date-fns react-hot-toast
npm install tailwindcss postcss autoprefixer -D
npx tailwindcss init -p
```

### Шаг 2: Структура файлов
```
src/
├── main/
│   ├── main.js          # Electron main process
│   ├── preload.js       # Context bridge
│   └── notifications.js # Notification manager
├── renderer/
│   ├── App.jsx
│   ├── main.jsx
│   ├── index.css
│   ├── components/
│   │   ├── TaskCard.jsx
│   │   ├── Calendar.jsx
│   │   ├── TagManager.jsx
│   │   └── Sidebar.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── TaskDetail.jsx
│   │   └── Settings.jsx
│   ├── hooks/
│   │   ├── useTasks.js
│   │   ├── useAuth.js
│   │   └── useNotifications.js
│   └── firebase/
│       ├── config.js
│       ├── auth.js
│       └── database.js
```

### Шаг 3: Electron Main Process

```javascript
// src/main/main.js
const { app, BrowserWindow, Notification, Tray, Menu } = require('electron');
const path = require('path');

let mainWindow;
let tray;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    icon: path.join(__dirname, '../../public/icon.png'),
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#1a1a2e'
  });

  // Development or Production
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../../dist/index.html'));
  }
}

// Уведомления
function showNotification(title, body) {
  new Notification({ title, body }).show();
}

// Системный трей
function createTray() {
  tray = new Tray(path.join(__dirname, '../../public/icon.png'));
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Открыть', click: () => mainWindow.show() },
    { type: 'separator' },
    { label: 'Выход', click: () => app.quit() }
  ]);
  tray.setToolTip('Задачник');
  tray.setContextMenu(contextMenu);
  tray.on('click', () => mainWindow.show());
}

app.whenReady().then(() => {
  createWindow();
  createTray();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
```

### Шаг 4: Preload Script

```javascript
// src/main/preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  showNotification: (title, body) => ipcRenderer.send('show-notification', title, body),
  onNewTask: (callback) => ipcRenderer.on('new-task', callback),
  setBadge: (count) => ipcRenderer.send('set-badge', count)
});
```

### Шаг 5: Firebase Configuration

```javascript
// src/renderer/firebase/config.js
import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
export const auth = getAuth(app);
```

### Шаг 6: Package.json Scripts

```json
{
  "main": "src/main/main.js",
  "scripts": {
    "dev": "concurrently \"vite\" \"wait-on http://localhost:5173 && electron .\"",
    "build": "vite build",
    "build:win": "vite build && electron-builder --win",
    "dist": "electron-builder"
  },
  "build": {
    "appId": "com.zadachnik.app",
    "productName": "Задачник",
    "directories": {
      "output": "release"
    },
    "win": {
      "target": "nsis",
      "icon": "public/icon.ico"
    },
    "nsis": {
      "oneClick": false,
      "allowToChangeInstallationDirectory": true
    }
  }
}
```

## Firebase Rules (бесплатно!)

```json
{
  "rules": {
    "tasks": {
      ".read": "auth != null",
      ".write": "auth != null && root.child('users').child(auth.uid).child('role').val() === 'admin'"
    },
    "tags": {
      ".read": "auth != null",
      ".write": "auth != null && root.child('users').child(auth.uid).child('role').val() === 'admin'"
    },
    "users": {
      ".read": "auth != null",
      "$uid": {
        ".write": "$uid === auth.uid"
      }
    }
  }
}
```

## UI Компоненты (примеры)

### TaskCard.jsx
```jsx
export function TaskCard({ task, onComplete }) {
  return (
    <div className="bg-gray-800 rounded-xl p-4 border border-gray-700 hover:border-purple-500 transition-all">
      <div className="flex items-start gap-3">
        <input 
          type="checkbox" 
          checked={task.completed}
          onChange={() => onComplete(task.id)}
          className="mt-1 rounded border-gray-600"
        />
        <div className="flex-1">
          <h3 className="font-medium text-white">{task.title}</h3>
          <p className="text-gray-400 text-sm mt-1">{task.description}</p>
          <div className="flex gap-2 mt-3">
            {task.tags?.map(tag => (
              <span 
                key={tag.id}
                style={{ backgroundColor: tag.color }}
                className="px-2 py-1 rounded-full text-xs text-white"
              >
                {tag.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
```

## Чеклист перед сборкой

- [ ] `.env` файл заполнен
- [ ] Иконка `public/icon.ico` (256x256)
- [ ] Firebase правила настроены
- [ ] Тестовые пользователи созданы
- [ ] `npm run build:win` работает

## Troubleshooting

**Ошибка "Cannot find module 'electron'"**
→ Убедись что electron в devDependencies

**Белый экран после сборки**
→ Проверь пути в main.js: `loadFile` должен указывать на `dist/index.html`

**Уведомления не работают**
→ В Windows нужен App ID. Добавь в main.js:
```js
app.setAppUserModelId('com.zadachnik.app');
```
