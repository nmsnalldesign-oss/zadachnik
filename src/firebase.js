import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

// Вставляем ключи напрямую, раз .env не подхватывается
const firebaseConfig = {
    apiKey: "AIzaSyCv0497tGQIUrxJ-rZGwYg3enlV_jcnydE",
    authDomain: "zadachnik-app.firebaseapp.com",
    databaseURL: "https://zadachnik-app-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "zadachnik-app",
    storageBucket: "zadachnik-app.firebasestorage.app",
    messagingSenderId: "993092063862",
    appId: "1:993092063862:web:6ae55d0536c3e522a10557"
};
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
