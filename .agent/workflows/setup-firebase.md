---
description: Пошаговая настройка Firebase для проекта Задачник
---

# 🔥 Настройка Firebase (бесплатно)

## Шаг 1: Создание проекта Firebase

1. Перейди на https://console.firebase.google.com/
2. Нажми **"Create a project"** или **"Добавить проект"**
3. Введи название: `zadachnik`
4. Отключи Google Analytics (не нужен для MVP)
5. Нажми **"Create project"**

## Шаг 2: Включение Authentication

1. В левом меню выбери **Authentication**
2. Нажми **"Get started"**
3. Выбери метод **"Email/Password"**
4. Включи **"Email/Password"** (первый переключатель)
5. Нажми **"Save"**

## Шаг 3: Создание пользователей

1. Перейди на вкладку **"Users"**
2. Нажми **"Add user"**
3. Создай аккаунт для себя:
   - Email: твой@email.com
   - Password: надёжный пароль
4. Создай аккаунт для девушки:
   - Email: её@email.com
   - Password: её пароль

**Запиши User UID обоих пользователей!** (они понадобятся для настройки ролей)

## Шаг 4: Настройка Realtime Database

1. В левом меню выбери **Realtime Database**
2. Нажми **"Create Database"**
3. Выбери регион: **europe-west1** (ближайший)
4. Выбери **"Start in test mode"** (потом настроим правила)
5. Нажми **"Enable"**

## Шаг 5: Настройка правил безопасности

1. Перейди на вкладку **"Rules"**
2. Замени правила на:

```json
{
  "rules": {
    "tasks": {
      ".read": "auth != null",
      ".write": "auth != null && root.child('users').child(auth.uid).child('role').val() === 'admin'",
      "$taskId": {
        "completed": {
          ".write": "auth != null"
        }
      }
    },
    "tags": {
      ".read": "auth != null",
      ".write": "auth != null && root.child('users').child(auth.uid).child('role').val() === 'admin'"
    },
    "users": {
      ".read": "auth != null",
      "$uid": {
        ".write": "$uid === auth.uid || root.child('users').child(auth.uid).child('role').val() === 'admin'"
      }
    }
  }
}
```

3. Нажми **"Publish"**

## Шаг 6: Создание структуры данных

1. Перейди на вкладку **"Data"**
2. Нажми на **"+"** рядом с названием базы
3. Добавь начальные данные:

**Путь:** `users/ТВОЙ_USER_UID`
```json
{
  "email": "твой@email.com",
  "name": "Никита",
  "role": "admin"
}
```

**Путь:** `users/ЕЁ_USER_UID`
```json
{
  "email": "её@email.com",
  "name": "Её имя",
  "role": "user"
}
```

## Шаг 7: Получение конфигурации

1. Нажми на ⚙️ (шестерёнка) → **Project settings**
2. Прокрути вниз до **"Your apps"**
3. Нажми на **"</>"** (Web app)
4. Введи название: `Задачник Web`
5. Нажми **"Register app"**
6. Скопируй конфигурацию:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "zadachnik-xxxxx.firebaseapp.com",
  databaseURL: "https://zadachnik-xxxxx-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "zadachnik-xxxxx",
  storageBucket: "zadachnik-xxxxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

## Шаг 8: Создание .env файла

// turbo
Создай файл `.env` в корне проекта:

```bash
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=zadachnik-xxxxx.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://zadachnik-xxxxx-default-rtdb.europe-west1.firebasedatabase.app
VITE_FIREBASE_PROJECT_ID=zadachnik-xxxxx
VITE_FIREBASE_STORAGE_BUCKET=zadachnik-xxxxx.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef
```

## ✅ Готово!

Firebase настроен. Теперь можно запускать приложение:

```bash
npm run dev
```

## Лимиты бесплатного плана (Spark)

| Ресурс | Лимит |
|--------|-------|
| Realtime Database | 1 GB хранилище |
| Одновременные подключения | 100 |
| Загрузка/скачивание | 10 GB/месяц |
| Аутентификация | Безлимитно |

**Этого более чем достаточно для задачника на двоих!**
