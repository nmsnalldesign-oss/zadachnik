# 📋 Задачник — AI Project Rules

## 🎯 Цель проекта
Создать десктопное приложение (Electron) для управления задачами с облачной синхронизацией через Firebase.

## 🏗️ Технологический стек

| Компонент | Технология | Причина выбора |
|-----------|------------|----------------|
| **Desktop Runtime** | Electron | Кроссплатформенность, уведомления, EXE сборка |
| **Frontend** | React + Vite | Быстрая разработка, компоненты |
| **Стилизация** | Tailwind CSS | Быстрая стилизация, кастомные цвета тегов |
| **База данных** | Firebase Realtime Database | Бесплатно, real-time синхронизация |
| **Аутентификация** | Firebase Auth (Email) | Простая авторизация для двух пользователей |
| **Уведомления** | Electron Notification API | Нативные системные уведомления |
| **Сборка EXE** | electron-builder | Автоматическая сборка под Windows |

## 📁 Структура проекта

```
Задачник/
├── src/
│   ├── main/           # Electron main process
│   │   ├── main.js     # Главный процесс, уведомления
│   │   └── preload.js  # Безопасный мост API
│   ├── renderer/       # React приложение
│   │   ├── components/ # UI компоненты
│   │   ├── pages/      # Страницы
│   │   ├── hooks/      # React hooks
│   │   ├── firebase/   # Firebase конфигурация
│   │   └── App.jsx
│   └── shared/         # Общие типы и утилиты
├── public/
├── electron-builder.yml
├── package.json
├── vite.config.js
├── tailwind.config.js
└── firebase.json
```

## 🔧 Правила разработки

### 1. Архитектура
- Разделять main process и renderer process строго
- Использовать contextBridge для безопасной связи
- Хранить Firebase credentials в .env файле (НЕ в коде!)

### 2. Firebase
- Использовать Realtime Database для мгновенной синхронизации
- Структура данных:
```javascript
{
  "tasks": {
    "taskId": {
      "title": "...",
      "description": "...",
      "dueDate": "2026-02-05",
      "tags": ["urgent", "social"],
      "completed": false,
      "createdBy": "userId",
      "assignedTo": "userId",
      "createdAt": 1738589134000
    }
  },
  "tags": {
    "tagId": {
      "name": "urgent",
      "color": "#FF6B6B"
    }
  },
  "users": {
    "userId": {
      "name": "Никита",
      "role": "admin"
    }
  }
}
```

### 3. Уведомления
- Уведомлять о новых задачах через Electron Notification
- Проверять новые задачи каждые 30 секунд
- Показывать badge на иконке в трее

### 4. UI/UX Требования
- Календарный вид на неделю
- Список задач с фильтрами по тегам
- Drag-and-drop для перемещения задач
- Markdown поддержка для описаний
- Темная тема по умолчанию (premium feel)

### 5. Роли пользователей
- **Admin (ты)**: создание, редактирование, удаление задач
- **User (девушка)**: просмотр, отметка выполнения

## 🤖 AI Agent Capabilities & Visual Standards

### Функциональные навыки:
1.  **Autonomous Feature Execution** — Полное планирование и написание фич.
2.  **Multi-file Reasoning** — Глубокое понимание связей между всеми файлами.
3.  **Context Retention** — Максимальное удержание контекста проекта.
4.  **Iterative Debugging** — Самостоятельный поиск и исправление ошибок.
5.  **Bento-UI Generation** — Проектирование современных интерфейсов по сетке.
6.  **Micro-interaction Design** — Разработка тонких анимаций отклика.
7.  **Terminal Mastery** — Автономная работа с консолью и билдами.
8.  **API Orchestration** — Связывание сложных сервисов (Firebase/Telegram).
9.  **Security Auditing** — Проверка безопасности ключей и базы.
10. **Performance Tuning** — Оптимизация скорости работы GUI.

### Визуальные стандарты (Luxury Feel):
1.  **Glassmorphism & Frosted Glass** — Эффекты стекла с блюром фона.
2.  **Layered Depth (Z-axis)** — Физическая глубина через тени.
3.  **Adaptive Gradients** — Живые, мягкие переходы цветов.
4.  **Bento Motion Layout** — Секвентальная анимация блоков.
5.  **Luxury Micro-Interactions** — Пружинные (spring) эффекты и мягкое свечение.
6.  **Modern Minimalist Icons** — Баланс веса и размера иконок.
7.  **Fluid Typography Scaling** — Адаптивная типографика при зуме.

## 🚫 Запреты

- НЕ использовать эмодзи в ответах пользователю (никогда).
- НЕ использовать sqlite для синхронизации
- НЕ хранить данные только локально
- НЕ требовать статический IP или VPN
- НЕ использовать платные сервисы

## ✅ Критерии успеха

1. Приложение собирается в .exe
2. Данные синхронизируются между двумя компьютерами
3. Уведомления работают при новых задачах
4. Теги имеют кастомные цвета
5. Можно вставлять длинные тексты (посты)
6. Календарный вид на неделю

## 📝 Команды разработки

```bash
# Установка зависимостей
npm install

# Разработка (hot reload)
npm run dev

# Сборка EXE
npm run build:win

# Создание установщика
npm run dist
```

## 🔑 Переменные окружения (.env)

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_DATABASE_URL=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```
