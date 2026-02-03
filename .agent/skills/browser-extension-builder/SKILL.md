---
name: browser-extension-builder
description: Профессиональная разработка расширений для браузеров (Chrome, Яндекс, Edge) с использованием Manifest V3 и современных практик.
---

# Browser Extension Builder

Экспертный скилл для создания высококачественных расширений браузера с нуля.

## 🎯 Когда использовать

- Создание расширений для Chrome/Яндекс/Edge/Opera
- Модификация контента веб-страниц
- Автоматизация действий в браузере
- Скачивание медиа-контента
- Парсинг данных с сайтов
- Интеграция с внешними API

## 🏗️ Архитектура расширения

### 1. **Manifest V3** (обязательно для современных браузеров)

```json
{
  "manifest_version": 3,
  "name": "Extension Name",
  "version": "1.0.0",
  "description": "Extension description",
  "permissions": [],
  "host_permissions": [],
  "action": {
    "default_popup": "popup.html",
    "default_icon": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  "background": {
    "service_worker": "background.js"
  },
  "content_scripts": [
    {
      "matches": ["<all_urls>"],
      "js": ["content.js"],
      "css": ["content.css"]
    }
  ]
}
```

### 2. **Компоненты расширения**

#### **Content Script** (`content.js`)
- Внедряется в веб-страницы
- Имеет доступ к DOM
- Может модифицировать HTML/CSS
- Изолированный контекст (не видит переменные страницы)

```javascript
// Пример: добавление кнопки на страницу
function injectDownloadButton(videoElement) {
  const button = document.createElement('button');
  button.textContent = '⬇ Скачать';
  button.className = 'download-btn';
  button.addEventListener('click', () => {
    chrome.runtime.sendMessage({
      action: 'download',
      url: extractVideoUrl(videoElement)
    });
  });
  videoElement.parentElement.appendChild(button);
}
```

#### **Background Service Worker** (`background.js`)
- Работает в фоне
- Обрабатывает события
- Управляет скачиваниями
- Хранит состояние

```javascript
// Пример: обработка сообщений от content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'download') {
    chrome.downloads.download({
      url: message.url,
      filename: `video_${Date.now()}.mp4`
    });
  }
});
```

#### **Popup** (`popup.html`, `popup.js`)
- Интерфейс расширения (иконка в панели)
- Настройки
- Статистика

#### **Options Page** (опционально)
- Страница настроек
- Доступна через `chrome://extensions`

### 3. **Permissions (Разрешения)**

```json
{
  "permissions": [
    "storage",        // Хранение данных
    "downloads",      // Скачивание файлов
    "tabs",           // Работа с вкладками
    "activeTab",      // Доступ к активной вкладке
    "scripting"       // Внедрение скриптов
  ],
  "host_permissions": [
    "https://www.pinterest.com/*",
    "https://pinterest.com/*"
  ]
}
```

## 🔧 Технологический стек

### **Обязательные технологии:**
- **JavaScript (ES6+)** — основной язык
- **Chrome Extension API** — взаимодействие с браузером
- **HTML5/CSS3** — интерфейс popup

### **Рекомендуемые библиотеки:**
- **Webpack/Vite** — сборка проекта
- **TypeScript** — типизация (опционально)
- **Tailwind CSS** — стилизация popup
- **FFmpeg.js** — конвертация видео (если нужно)
- **Axios** — HTTP-запросы

### **Инструменты разработки:**
- **Chrome DevTools** — отладка
- **Extension Reloader** — автоперезагрузка при разработке
- **web-ext** — тестирование в Firefox

## 📋 Workflow разработки

### **Этап 1: Анализ целевого сайта**
1. Открыть DevTools на целевом сайте
2. Найти элементы для модификации (видео, кнопки)
3. Изучить сетевые запросы (Network tab)
4. Определить формат медиа (MP4, HLS, DASH)
5. Проверить защиту от скачивания

### **Этап 2: Создание структуры проекта**
```
extension/
├── manifest.json
├── background.js
├── content/
│   ├── content.js
│   └── content.css
├── popup/
│   ├── popup.html
│   ├── popup.js
│   └── popup.css
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── utils/
    ├── video-extractor.js
    └── storage.js
```

### **Этап 3: Разработка функционала**
1. **Content Script** — внедрение UI
2. **Video Extraction** — поиск URL видео
3. **Background Worker** — обработка скачивания
4. **Error Handling** — обработка ошибок
5. **Storage** — сохранение настроек

### **Этап 4: Тестирование**
1. Загрузить расширение в режиме разработчика
2. Протестировать на разных страницах
3. Проверить работу в Incognito
4. Тестировать обновления сайта

### **Этап 5: Публикация**
1. Подготовить иконки (16x16, 48x48, 128x128)
2. Написать описание
3. Создать скриншоты
4. Упаковать в .zip
5. Опубликовать в Chrome Web Store

## 🎨 Best Practices

### **Производительность:**
- Минимизировать код в content script
- Использовать debounce для событий
- Lazy loading для тяжелых библиотек

### **Безопасность:**
- Валидация всех входных данных
- Использование Content Security Policy
- Минимальные permissions
- Никаких `eval()` и `innerHTML` с внешними данными

### **UX:**
- Понятные иконки и текст
- Feedback при действиях (loading, success, error)
- Настройки для кастомизации
- Keyboard shortcuts

### **Совместимость:**
- Тестировать в Chrome, Edge, Яндекс
- Проверять на разных разрешениях экрана
- Поддержка темной темы

## 🔍 Извлечение видео (специфика)

### **Прямые ссылки (MP4, WebM):**
```javascript
function extractDirectVideoUrl(element) {
  const video = element.querySelector('video');
  if (video && video.src) {
    return video.src;
  }
  // Проверка source элементов
  const sources = video.querySelectorAll('source');
  for (let source of sources) {
    if (source.src && source.type.includes('mp4')) {
      return source.src;
    }
  }
}
```

### **HLS/DASH (потоковое видео):**
```javascript
// Требуется конвертация через FFmpeg.js или серверную обработку
function extractHLSUrl() {
  // Поиск .m3u8 файлов в Network requests
  const performanceEntries = performance.getEntriesByType('resource');
  const hlsUrl = performanceEntries.find(e => e.name.includes('.m3u8'));
  return hlsUrl?.name;
}
```

### **Из JSON/API:**
```javascript
// Перехват fetch/XHR запросов
const originalFetch = window.fetch;
window.fetch = function(...args) {
  return originalFetch.apply(this, args).then(response => {
    if (args[0].includes('/video/')) {
      response.clone().json().then(data => {
        // Извлечь URL из JSON
        chrome.runtime.sendMessage({
          action: 'videoFound',
          url: data.video_url
        });
      });
    }
    return response;
  });
};
```

## 📦 Пример полного расширения

### **manifest.json**
```json
{
  "manifest_version": 3,
  "name": "Pinterest Video Downloader",
  "version": "1.0.0",
  "description": "Скачивание видео с Pinterest в один клик",
  "permissions": ["downloads", "storage"],
  "host_permissions": ["https://*.pinterest.com/*"],
  "action": {
    "default_popup": "popup/popup.html",
    "default_icon": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  "background": {
    "service_worker": "background.js"
  },
  "content_scripts": [{
    "matches": ["https://*.pinterest.com/*"],
    "js": ["content/content.js"],
    "css": ["content/content.css"],
    "run_at": "document_idle"
  }]
}
```

### **content.js (упрощённый)**
```javascript
// Наблюдение за новыми видео (Pinterest использует SPA)
const observer = new MutationObserver(() => {
  const videos = document.querySelectorAll('video:not([data-download-added])');
  videos.forEach(addDownloadButton);
});

observer.observe(document.body, {
  childList: true,
  subtree: true
});

function addDownloadButton(video) {
  video.setAttribute('data-download-added', 'true');
  
  const button = document.createElement('button');
  button.className = 'pinterest-dl-btn';
  button.innerHTML = '⬇';
  button.title = 'Скачать видео';
  
  button.addEventListener('click', async (e) => {
    e.stopPropagation();
    const url = extractVideoUrl(video);
    if (url) {
      chrome.runtime.sendMessage({
        action: 'download',
        url: url,
        filename: `pinterest_${Date.now()}.mp4`
      });
    }
  });
  
  video.parentElement.style.position = 'relative';
  video.parentElement.appendChild(button);
}

function extractVideoUrl(video) {
  // Попытка 1: прямой src
  if (video.src && !video.src.startsWith('blob:')) {
    return video.src;
  }
  
  // Попытка 2: source элементы
  const source = video.querySelector('source[type*="mp4"]');
  if (source?.src) {
    return source.src;
  }
  
  // Попытка 3: data-атрибуты
  return video.dataset.src || video.dataset.videoSrc;
}
```

### **background.js**
```javascript
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'download') {
    chrome.downloads.download({
      url: message.url,
      filename: message.filename || 'video.mp4',
      saveAs: false
    }, (downloadId) => {
      if (chrome.runtime.lastError) {
        console.error('Download failed:', chrome.runtime.lastError);
      } else {
        console.log('Download started:', downloadId);
      }
    });
  }
});
```

## 🚨 Частые проблемы и решения

### **Проблема: CORS при скачивании**
**Решение:** Использовать `fetch()` в background script с правами расширения

### **Проблема: Видео в формате blob:**
**Решение:** Перехватывать оригинальные запросы или использовать MediaRecorder API

### **Проблема: Динамический контент не обнаруживается**
**Решение:** MutationObserver для отслеживания изменений DOM

### **Проблема: Расширение не работает после обновления сайта**
**Решение:** Использовать гибкие селекторы, регулярные обновления

## 📚 Полезные ресурсы

- [Chrome Extension API Reference](https://developer.chrome.com/docs/extensions/reference/)
- [Manifest V3 Migration Guide](https://developer.chrome.com/docs/extensions/mv3/intro/)
- [Extension Examples](https://github.com/GoogleChrome/chrome-extensions-samples)

## ✅ Чеклист перед релизом

- [ ] Все permissions минимальны и обоснованы
- [ ] Иконки в 3 размерах (16, 48, 128)
- [ ] Описание и скриншоты готовы
- [ ] Тестирование в Chrome, Edge, Яндекс
- [ ] Обработка всех ошибок
- [ ] Нет console.log в продакшене
- [ ] Privacy Policy (если собираются данные)
- [ ] Версионирование в manifest.json
