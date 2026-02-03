import React, { useState, useEffect, useMemo } from 'react';
import { auth, db } from '../firebase.js';
import { onAuthStateChanged, signOut, signInWithEmailAndPassword } from 'firebase/auth';
import { ref, onValue, push, set, update, remove } from 'firebase/database';
import {
    format, addDays, isSameDay, parseISO, startOfDay,
    startOfMonth, endOfMonth, eachDayOfInterval, getDay, isToday, addMonths, subMonths
} from 'date-fns';
import { ru } from 'date-fns/locale';
import {
    Layout, Calendar as CalIcon, Settings, LogOut,
    Minus, Square, X, Plus, ChevronLeft, ChevronRight,
    Sun, Moon, ZoomIn, ZoomOut
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { motion } from 'framer-motion';

// --- AUTH ---
function Auth() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isRegister, setIsRegister] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email || !password) return toast.error('Заполни все поля');
        setLoading(true);
        try {
            if (isRegister) {
                const res = await createUserWithEmailAndPassword(auth, email.trim(), password);
                // Сразу прописываем роль 'user' в базу для безопасности
                await set(ref(db, `users/${res.user.uid}`), {
                    email: email.trim(),
                    role: 'user',
                    createdAt: Date.now()
                });
                toast.success('Аккаунт создан!');
            } else {
                await signInWithEmailAndPassword(auth, email.trim(), password);
            }
        } catch (e) {
            console.error(e);
            toast.error(isRegister ? 'Ошибка регистрации' : 'Неверные данные');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-screen flex items-center justify-center bg-[#f3f3f3] dark:bg-[#09090b]">
            <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="w-80 p-8 border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-lg shadow-sm">
                <h1 className="text-xl font-bold mb-6 dark:text-white">{isRegister ? 'Регистрация' : 'Вход в систему'}</h1>
                <form onSubmit={handleSubmit} className="space-y-3 text-sm">
                    <input className="w-full p-2.5 border bg-transparent rounded dark:text-white dark:border-zinc-700 outline-none focus:border-blue-500" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
                    <input className="w-full p-2.5 border bg-transparent rounded dark:text-white dark:border-zinc-700 outline-none focus:border-blue-500" type="password" placeholder="Пароль" value={password} onChange={e => setPassword(e.target.value)} />
                    <button disabled={loading} className="w-full bg-blue-600 text-white p-2.5 rounded hover:bg-blue-700 font-bold transition-all active:scale-95 disabled:opacity-50">
                        {loading ? 'Секунду...' : isRegister ? 'Создать аккаунт' : 'Войти'}
                    </button>
                </form>
                <button
                    onClick={() => setIsRegister(!isRegister)}
                    className="w-full mt-4 text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 opacity-80"
                >
                    {isRegister ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'}
                </button>
            </motion.div>
        </div>
    );
}

// --- APP ---
export default function App() {
    const [user, setUser] = useState(null);
    const [role, setRole] = useState('user');
    const [tasks, setTasks] = useState([]);

    // Settings
    const [dark, setDark] = useState(true);
    const [zoom, setZoom] = useState(1);
    const [view, setView] = useState('kanban'); // 'kanban' | 'calendar'
    const [currentDate, setCurrentDate] = useState(new Date()); // For Calendar nav

    // Modal
    const [showAdd, setShowAdd] = useState(false);
    const [addDate, setAddDate] = useState(null);
    const [newTitle, setNewTitle] = useState('');

    useEffect(() => { document.documentElement.className = dark ? 'dark' : 'light'; }, [dark]);

    useEffect(() => {
        return onAuthStateChanged(auth, u => {
            setUser(u);
            if (u) {
                onValue(ref(db, `users/${u.uid}/role`), s => setRole(s.val() || 'user'));
                onValue(ref(db, 'tasks'), s => {
                    const d = s.val();
                    setTasks(d ? Object.entries(d).map(([id, v]) => ({ id, ...v })) : []);
                });
            }
        });
    }, []);

    const onDrop = (day) => {
        if (window.draggedTaskId) {
            update(ref(db, `tasks/${window.draggedTaskId}`), { dueDate: format(day, 'yyyy-MM-dd') });
            toast.success('Перенесено');
            window.draggedTaskId = null;
        }
    };

    const getDaysInMonth = () => {
        const start = startOfMonth(currentDate);
        const end = endOfMonth(currentDate);
        const days = eachDayOfInterval({ start, end });

        // Fill previous days
        const startDay = getDay(start); // 0 = sun, 1 = mon
        const shift = startDay === 0 ? 6 : startDay - 1;
        const blanks = Array(shift).fill(null);

        return [...blanks, ...days];
    };

    if (!user) return <Auth />;

    return (
        <div className="app-shell" style={{ zoom: zoom }}> {/* ИСПОЛЬЗУЕМ CSS ZOOM */}
            <Toaster position="bottom-right" />

            {/* SIDEBAR */}
            <aside className="sidebar pt-10 drag-handle">
                <div className="px-6 mb-8 no-drag">
                    <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-lg mb-2">Z</div>
                    <p className="text-xs font-medium opacity-50 uppercase tracking-wider">Рабочее место</p>
                </div>

                <nav className="flex-1 space-y-1 no-drag">
                    <div onClick={() => setView('kanban')} className={`sidebar-link ${view === 'kanban' ? 'active' : ''}`}>
                        <Layout size={18} />
                        <span className="hidden md:inline">Неделя (Канбан)</span>
                    </div>
                    <div onClick={() => setView('calendar')} className={`sidebar-link ${view === 'calendar' ? 'active' : ''}`}>
                        <CalIcon size={18} />
                        <span className="hidden md:inline">Календарь</span>
                    </div>
                </nav>

                <div className="mt-auto p-4 space-y-1 no-drag border-t border-[var(--border-mn)]">
                    <div className="sidebar-link" onClick={() => signOut(auth)}>
                        <LogOut size={18} /> <span className="hidden md:inline">Выйти</span>
                    </div>
                </div>
            </aside>

            {/* MAIN */}
            <main className="main-content">

                {/* WINDOW TITLE BAR */}
                <header className="h-10 flex items-center justify-between border-b border-[var(--border-mn)] bg-[var(--bg-app)] drag-handle shrink-0">
                    <div className="px-4 flex items-center gap-4 no-drag">
                        <span className="text-xs font-bold uppercase opacity-50">{role === 'admin' ? 'Администратор' : 'Наблюдатель'}</span>

                        <div className="h-3 w-[1px] bg-[var(--border-mn)]" />

                        <button onClick={() => setDark(!dark)} title="Тема">
                            {dark ? <Sun size={14} /> : <Moon size={14} />}
                        </button>

                        <div className="flex items-center gap-1 bg-[var(--bg-sidebar)] rounded px-1 border border-[var(--border-mn)]">
                            <button onClick={() => setZoom(z => Math.max(0.7, z - 0.1))} className="p-1 hover:text-blue-500"><ZoomOut size={12} /></button>
                            <span className="text-[10px] w-8 text-center">{Math.round(zoom * 100)}%</span>
                            <button onClick={() => setZoom(z => Math.min(1.5, z + 0.1))} className="p-1 hover:text-blue-500"><ZoomIn size={12} /></button>
                        </div>
                    </div>

                    {/* NATIVE WINDOW CONTROLS */}
                    <div className="win-controls">
                        <div className="win-btn" onClick={() => window.electronAPI.minimize()}><Minus size={16} /></div>
                        <div className="win-btn" onClick={() => window.electronAPI.maximize()}><Square size={14} /></div>
                        <div className="win-btn win-btn-close" onClick={() => window.electronAPI.close()}><X size={16} /></div>
                    </div>
                </header>

                {/* CONTENT AREA */}
                <div className="flex-1 overflow-auto bg-[var(--bg-app)]">

                    {/* VIEW: KANBAN */}
                    {view === 'kanban' && (
                        <div className="flex h-full p-4 gap-4 overflow-x-auto">
                            {Array.from({ length: 7 }, (_, i) => addDays(startOfDay(new Date()), i)).map(day => (
                                <div
                                    key={day.toISOString()}
                                    onDragOver={e => e.preventDefault()}
                                    onDrop={() => onDrop(day)}
                                    className="min-w-[280px] w-[14%] h-full flex flex-col bg-[var(--bg-sidebar)]/30 rounded-lg border border-[var(--border-mn)]"
                                >
                                    <div className="p-3 border-b border-[var(--border-mn)] flex justify-between items-center bg-[var(--bg-app)] sticky top-0 z-10 rounded-t-lg">
                                        <div>
                                            <div className={`text-sm font-bold ${isToday(day) ? 'text-blue-500' : ''}`}>{format(day, 'EEEE', { locale: ru })}</div>
                                            <div className="text-xs opacity-50">{format(day, 'd MMM')}</div>
                                        </div>
                                        <button onClick={() => { setAddDate(day); setShowAdd(true); }} className="hover:text-blue-500"><Plus size={16} /></button>
                                    </div>
                                    <div className="flex-1 overflow-y-auto p-2">
                                        {tasks.filter(t => isSameDay(parseISO(t.dueDate), day)).map(t => (
                                            <div key={t.id} draggable onDragStart={() => window.draggedTaskId = t.id} className="task-item group">
                                                <div className="flex items-start gap-2">
                                                    <div onClick={() => update(ref(db, `tasks/${t.id}`), { completed: !t.completed })} className={`w-4 h-4 mt-0.5 border rounded cursor-pointer flex items-center justify-center ${t.completed ? 'bg-blue-600 border-blue-600' : 'border-gray-400'}`}>
                                                        {t.completed && <div className="w-2 h-2 bg-white rounded-[1px]" />}
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className={`font-medium ${t.completed ? 'line-through opacity-50' : ''}`}>{t.title}</div>
                                                        {role === 'admin' && <button onClick={() => remove(ref(db, `tasks/${t.id}`))} className="text-xs text-red-500 opacity-0 group-hover:opacity-100 mt-1">Удалить</button>}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* VIEW: CALENDAR */}
                    {view === 'calendar' && (
                        <div className="h-full flex flex-col">
                            <div className="h-14 flex items-center justify-between px-6 border-b border-[var(--border-mn)] bg-[var(--bg-app)]">
                                <h2 className="text-lg font-bold capitalize">{format(currentDate, 'LLLL yyyy', { locale: ru })}</h2>
                                <div className="flex gap-2">
                                    <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-2 hover:bg-[var(--hover-btn)] rounded"><ChevronLeft size={16} /></button>
                                    <button onClick={() => setCurrentDate(new Date())} className="px-3 text-sm font-medium hover:bg-[var(--hover-btn)] rounded">Сегодня</button>
                                    <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-2 hover:bg-[var(--hover-btn)] rounded"><ChevronRight size={16} /></button>
                                </div>
                            </div>
                            <div className="grid grid-cols-7 border-b border-[var(--border-mn)]">
                                {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(d => <div key={d} className="p-2 text-center text-xs font-bold opacity-50">{d}</div>)}
                            </div>
                            <div className="flex-1 grid grid-cols-7 auto-rows-fr">
                                {getDaysInMonth().map((day, i) => {
                                    if (!day) return <div key={i} className="bg-[var(--bg-sidebar)]/20 border-r border-b border-[var(--border-mn)]" />;
                                    const dayTasks = tasks.filter(t => isSameDay(parseISO(t.dueDate), day));
                                    return (
                                        <div key={day.toISOString()} onDragOver={e => e.preventDefault()} onDrop={() => onDrop(day)} className={`calendar-day ${isToday(day) ? 'bg-blue-500/5' : ''}`}>
                                            <div className="flex justify-between items-start">
                                                <span className={`text-xs font-medium p-1 rounded ${isToday(day) ? 'bg-blue-600 text-white' : 'opacity-70'}`}>{format(day, 'd')}</span>
                                                <button onClick={() => { setAddDate(day); setShowAdd(true); }} className="opacity-0 hover:opacity-100 text-blue-500 p-1"><Plus size={12} /></button>
                                            </div>
                                            <div className="flex-1 overflow-y-auto space-y-1">
                                                {dayTasks.map(t => (
                                                    <div key={t.id} draggable onDragStart={() => window.draggedTaskId = t.id} className={`text-[10px] px-1 py-0.5 rounded truncate border ${t.completed ? 'bg-gray-100 dark:bg-zinc-800 text-gray-500 border-transparent line-through' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-100 border-blue-200 dark:border-blue-800'}`}>
                                                        {t.title}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )}

                </div>
            </main>

            {/* MODAL */}
            {showAdd && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-[var(--bg-card)] p-6 rounded-lg w-full max-w-sm border border-[var(--border-mn)] shadow-2xl">
                        <h3 className="font-bold mb-4">Дело на {format(addDate, 'd MMM')}</h3>
                        <form onSubmit={e => {
                            e.preventDefault();
                            if (!newTitle) return;
                            push(ref(db, 'tasks'), { title: newTitle, dueDate: format(addDate, 'yyyy-MM-dd'), completed: false });
                            setNewTitle(''); setShowAdd(false);
                        }}>
                            <input autoFocus className="luxe-input mb-4 text-[var(--text-main)]" placeholder="Что нужно сделать?" value={newTitle} onChange={e => setNewTitle(e.target.value)} />
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 text-sm">Отмена</button>
                                <button className="px-4 py-2 bg-blue-600 text-white text-sm rounded font-medium">Создать</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
