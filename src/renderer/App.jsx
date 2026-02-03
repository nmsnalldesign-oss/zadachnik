import React, { useState, useEffect, useMemo, useRef } from 'react';
import { auth, db } from '../firebase.js';
import { onAuthStateChanged, signOut, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { ref, onValue, push, set, update, remove, onDisconnect, serverTimestamp } from 'firebase/database';
import {
    format, addDays, isSameDay, parseISO, startOfDay,
    startOfMonth, endOfMonth, eachDayOfInterval, getDay, isToday, addMonths, subMonths, startOfWeek, endOfWeek, subWeeks, addWeeks
} from 'date-fns';
import { ru } from 'date-fns/locale';
import {
    Layout, Calendar as CalIcon, Settings, LogOut,
    Minus, Square, X, Plus, ChevronLeft, ChevronRight,
    Search, Bell, User, Star, Trash2, CheckCircle2, Circle, Camera, Edit3, Sun, Moon, Upload, Users as UsersIcon, Clock, Lock, Unlock, Link as LinkIcon, Eye
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const spring = { type: 'spring', stiffness: 400, damping: 30 };

const TAG_COLORS = [
    { name: 'Стандарт', color: 'transparent' },
    { name: 'Важно', color: '#ef4444' },
    { name: 'Работа', color: '#3b82f6' },
    { name: 'Личное', color: '#10b981' },
    { name: 'Семья', color: '#f59e0b' },
    { name: 'Идея', color: '#a855f7' }
];

const Linkify = ({ text }) => {
    if (!text) return null;
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = text.split(urlRegex);
    return parts.map((part, i) => {
        if (part.match(urlRegex)) {
            return <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline inline-flex items-center gap-1 no-drag" onClick={e => e.stopPropagation()}><LinkIcon size={10} /> Ссылка</a>;
        }
        return part;
    });
};

function Auth() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isRegister, setIsRegister] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (isRegister) {
                const res = await createUserWithEmailAndPassword(auth, email.trim(), password);
                await set(ref(db, `users/${res.user.uid}`), {
                    email: email.trim(),
                    username: email.split('@')[0],
                    role: 'user',
                    theme: 'dark'
                });
            } else {
                await signInWithEmailAndPassword(auth, email.trim(), password);
            }
        } catch (e) { toast.error('Ошибка входа'); }
        finally { setLoading(false); }
    };

    return (
        <div className="h-screen flex items-center justify-center bg-zinc-950 font-sans">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="w-80 p-8 rounded-[2rem] bg-zinc-900 border border-zinc-800 shadow-2xl">
                <h1 className="text-xl font-black mb-1 tracking-tight text-white text-center uppercase">ЗАДАЧНИК</h1>
                <p className="text-[9px] text-zinc-500 uppercase tracking-[0.3em] mb-8 text-center">Digital Workspace</p>
                <form onSubmit={handleSubmit} className="space-y-3">
                    <input className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl outline-none text-white text-xs" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
                    <input className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl outline-none text-white text-xs" type="password" placeholder="Пароль" value={password} onChange={e => setPassword(e.target.value)} />
                    <button className="w-full bg-blue-600 text-white p-3 rounded-xl font-black text-[10px] uppercase tracking-widest mt-2">{isRegister ? 'Создать' : 'Войти'}</button>
                </form>
                <button onClick={() => setIsRegister(!isRegister)} className="mt-6 w-full text-[8px] font-black text-zinc-600 uppercase tracking-widest">{isRegister ? 'Есть аккаунт' : 'Нет аккаунта'}</button>
            </motion.div>
        </div>
    );
}

export default function App() {
    const [user, setUser] = useState(null);
    const [userData, setUserData] = useState({});
    const [allUsers, setAllUsers] = useState({});
    const [tasks, setTasks] = useState([]);
    const [view, setView] = useState('dashboard');
    const [currentDate, setCurrentDate] = useState(new Date());
    const [theme, setTheme] = useState('dark');
    const fileInputRef = useRef(null);
    const [sharedStickers, setSharedStickers] = useState([]);
    const [viewingUser, setViewingUser] = useState(null);

    // Modals
    const [showAdd, setShowAdd] = useState(false);
    const [editTask, setEditTask] = useState(null);
    const [addDate, setAddDate] = useState(null);
    const [newTitle, setNewTitle] = useState('');
    const [newDesc, setNewDesc] = useState('');
    const [taskColor, setTaskColor] = useState(TAG_COLORS[0].color);

    // Profile Edit
    const [editUsername, setEditUsername] = useState('');
    const [editAvatar, setEditAvatar] = useState('');

    useEffect(() => {
        return onAuthStateChanged(auth, u => {
            setUser(u);
            if (u) {
                const statusRef = ref(db, `users/${u.uid}/status`);
                set(statusRef, 'online');
                onDisconnect(statusRef).set('offline');

                onValue(ref(db, `users`), s => setAllUsers(s.val() || {}));
                onValue(ref(db, `users/${u.uid}`), s => {
                    const data = s.val() || {};
                    setUserData(data);
                    setEditUsername(data.username || '');
                    setEditAvatar(data.avatar || '');
                    setTheme(data.theme || 'dark');
                    document.documentElement.classList.toggle('dark', (data.theme || 'dark') === 'dark');
                });
                onValue(ref(db, 'tasks'), s => {
                    const d = s.val();
                    setTasks(d ? Object.entries(d).map(([id, v]) => ({ id, ...v })) : []);
                });
                onValue(ref(db, `shared_stickers`), s => {
                    setSharedStickers(Object.entries(s.val() || {}).map(([id, v]) => ({ id, ...v })));
                });
            }
        });
    }, []);

    const monthDays = useMemo(() => {
        const start = startOfMonth(currentDate);
        const calendarStart = startOfWeek(start, { weekStartsOn: 1 });
        const calendarEnd = endOfWeek(endOfMonth(currentDate), { weekStartsOn: 1 });
        return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
    }, [currentDate]);

    const weekDays = useMemo(() => {
        const start = startOfWeek(currentDate, { weekStartsOn: 1 });
        return Array.from({ length: 7 }, (_, i) => addDays(start, i));
    }, [currentDate]);

    const handleAddTask = () => {
        if (!newTitle) return;
        push(ref(db, 'tasks'), {
            title: newTitle,
            description: newDesc,
            dueDate: format(addDate || new Date(), 'yyyy-MM-dd'),
            completed: false,
            color: taskColor,
            createdBy: user.uid,
            createdAt: serverTimestamp()
        });
        setNewTitle(''); setNewDesc(''); setShowAdd(false);
        toast.success('Запланировано');
    };

    const handleUpdateTask = () => {
        if (!editTask) return;
        update(ref(db, `tasks/${editTask.id}`), {
            title: editTask.title,
            description: editTask.description || '',
            color: editTask.color
        });
        setEditTask(null);
        toast.success('Обновлено');
    };

    const onDrop = (day) => {
        if (window.draggedTaskId) {
            update(ref(db, `tasks/${window.draggedTaskId}`), { dueDate: format(day, 'yyyy-MM-dd') });
            window.draggedTaskId = null;
            toast.success('Перенесено');
        }
    };

    const unlockRandomSticker = () => {
        const today = format(new Date(), 'yyyy-MM-dd');
        const todayTasks = tasks.filter(t => t.dueDate === today);
        if (todayTasks.length > 0 && todayTasks.every(t => t.completed)) {
            const currentUnlocked = userData.unlockedStickers || {};
            const available = [1, 2, 3, 4, 5, 6, 7, 8].filter(n => !currentUnlocked[n]);
            if (available.length === 0) return toast.error('Коллекция собрана!');
            const random = available[Math.floor(Math.random() * available.length)];
            update(ref(db, `users/${user.uid}/unlockedStickers`), { [random]: true });
            toast.success(`Новый стикер открыт!`);
        } else {
            toast.error('Выполни все задачи на сегодня!');
        }
    };

    const placeSticker = (num) => {
        const id = push(ref(db, `shared_stickers`)).key;
        set(ref(db, `shared_stickers/${id}`), {
            url: `./collections/1/${num}.png`,
            x: 150, y: 150, locked: true, placedBy: user.uid
        });
        toast.success('Стикер наклеен');
    };

    const toggleLockSticker = (id, currentStatus) => {
        update(ref(db, `shared_stickers/${id}`), { locked: !currentStatus });
    };

    if (!user) return <Auth />;

    return (
        <div className={`h-screen w-screen flex overflow-hidden text-[13px] ${theme}`}>
            <Toaster position="bottom-right" />

            {/* СТИКЕРЫ */}
            <div className="sticker-container">
                {sharedStickers.map(s => (
                    <motion.div
                        key={s.id}
                        drag={!s.locked}
                        dragMomentum={false}
                        onDragEnd={(e, info) => {
                            update(ref(db, `shared_stickers/${s.id}`), {
                                x: s.x + info.offset.x, y: s.y + info.offset.y
                            });
                        }}
                        onDoubleClick={() => toggleLockSticker(s.id, s.locked)}
                        initial={false}
                        animate={{ x: s.x, y: s.y }}
                        className="sticker" style={{ width: '90px' }}
                    >
                        <div className="relative group/st">
                            <img src={s.url} alt="s" className="w-full h-auto no-drag select-none" />
                            {!s.locked && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-xl">
                                    <button onClick={(e) => { e.stopPropagation(); toggleLockSticker(s.id, false); }} className="p-1 bg-blue-600 rounded text-white mr-1 shadow-lg"><Lock size={12} /></button>
                                    <button onClick={(e) => { e.stopPropagation(); remove(ref(db, `shared_stickers/${s.id}`)); }} className="p-1 bg-red-600 rounded text-white shadow-lg"><Trash2 size={12} /></button>
                                </div>
                            )}
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* SIDEBAR */}
            <aside className="w-44 bg-zinc-900 border-r border-white/5 flex flex-col pt-6 shrink-0 no-drag theme-sidebar">
                <style>{`.light .theme-sidebar { background: #e2e8f0; border-right: 1px solid #cbd5e1; }`}</style>
                <div className="px-5 mb-8 flex items-center gap-2">
                    <span className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">ЗАДАЧНИК</span>
                </div>
                <div className="px-2 space-y-1 flex-1">
                    <button onClick={() => { setView('dashboard'); setViewingUser(null); }} className={`sidebar-btn w-full ${view === 'dashboard' ? 'active' : ''}`}><Layout size={14} /> <span>Неделя</span></button>
                    <button onClick={() => { setView('calendar'); setViewingUser(null); }} className={`sidebar-btn w-full ${view === 'calendar' ? 'active' : ''}`}><CalIcon size={14} /> <span>Календарь</span></button>
                    <button onClick={() => { setView('team'); setViewingUser(null); }} className={`sidebar-btn w-full ${view === 'team' ? 'active' : ''}`}><UsersIcon size={14} /> <span>Команда</span></button>
                    <button onClick={() => { setView('profile'); setViewingUser(null); }} className={`sidebar-btn w-full ${view === 'profile' ? 'active' : ''}`}><User size={14} /> <span>Профиль</span></button>
                </div>
                <div className="p-4 space-y-2">
                    <button onClick={() => update(ref(db, `users/${user.uid}`), { theme: theme === 'dark' ? 'light' : 'dark' })} className="sidebar-btn w-full">
                        {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />} <span className="uppercase text-[9px] tracking-widest leading-none">Тема</span>
                    </button>
                    <button onClick={() => signOut(auth)} className="sidebar-btn w-full text-red-500/60 hover:text-red-500 transition-colors"><LogOut size={14} /></button>
                </div>
            </aside>

            {/* MAIN */}
            <main className="flex-1 flex flex-col overflow-hidden bg-app transition-colors no-drag">
                <style>{`.light .bg-app { background: #f1f5f9; } .dark .bg-app { background: #08080a; }`}</style>
                <header className="h-12 border-b border-zinc-900/5 flex items-center justify-between px-6 bg-white/5 backdrop-blur-md drag-handle relative z-[100]">
                    <div className="flex items-center gap-2 no-drag">
                        <button onClick={() => setCurrentDate(view === 'calendar' ? subMonths(currentDate, 1) : subWeeks(currentDate, 1))} className="p-1 hover:bg-black/5 rounded transition-colors"><ChevronLeft size={14} /></button>
                        <span className="uppercase font-black text-[9px] opacity-40 tracking-widest min-w-[140px] text-center">{format(currentDate, view === 'calendar' ? 'LLLL yyyy' : 'd MMM yyyy', { locale: ru })}</span>
                        <button onClick={() => setCurrentDate(view === 'calendar' ? addMonths(currentDate, 1) : addWeeks(currentDate, 1))} className="p-1 hover:bg-black/5 rounded transition-colors"><ChevronRight size={14} /></button>
                    </div>

                    <div className="flex items-center gap-3 no-drag">
                        <div className="relative">
                            <img src={userData.avatar || 'https://via.placeholder.com/100'} className="w-7 h-7 rounded-lg border border-white/10 object-cover" />
                            <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-green-500 rounded-full border-2 border-zinc-900"></div>
                        </div>
                        <div className="win-controls ml-2 pl-4 border-l border-white/5">
                            <div className="win-btn" onClick={() => window.electronAPI.minimize()}><Minus size={14} /></div>
                            <div className="win-btn" onClick={() => window.electronAPI.maximize()}><Square size={10} /></div>
                            <div className="win-btn win-btn-close" onClick={() => window.electronAPI.close()}><X size={14} /></div>
                        </div>
                    </div>
                </header>

                <div className="flex-1 overflow-auto p-6 no-scrollbar custom-scrollbar relative z-10">
                    <AnimatePresence mode="wait">
                        {view === 'dashboard' && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex gap-3 min-w-max pb-4">
                                {weekDays.map(day => (
                                    <div key={day.toString()} onDragOver={e => e.preventDefault()} onDrop={() => onDrop(day)} className="w-64 flex flex-col bento-card">
                                        <div className="p-4 border-b border-zinc-900/5 flex justify-between items-center bg-black/5">
                                            <div>
                                                <div className={`text-[8px] font-black uppercase tracking-widest ${isToday(day) ? 'text-blue-500' : 'opacity-30'}`}>{format(day, 'EEEE', { locale: ru })}</div>
                                                <div className="font-black text-sm">{format(day, 'd MMM', { locale: ru })}</div>
                                            </div>
                                            <button onClick={() => { setAddDate(day); setShowAdd(true); }} className="w-7 h-7 rounded-lg bg-black/5 hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center no-drag"><Plus size={14} /></button>
                                        </div>
                                        <div className="flex-1 p-2 space-y-2 overflow-y-auto no-scrollbar pt-4">
                                            {tasks.filter(t => isSameDay(parseISO(t.dueDate), day)).map(t => (
                                                <div key={t.id} draggable onDragStart={() => window.draggedTaskId = t.id} onClick={() => setEditTask(t)} className={`task-card group relative cursor-pointer ${t.completed ? 'opacity-50' : 'opacity-100'}`}>
                                                    <div className="flex flex-col gap-1">
                                                        <div className="flex items-start gap-2">
                                                            <div className="w-1 h-3 rounded-full mt-1 shrink-0" style={{ backgroundColor: t.color || 'transparent' }}></div>
                                                            <span className="font-bold text-[11px] leading-tight tracking-tight">{t.title}</span>
                                                        </div>
                                                        {t.description && <p className="text-[9px] opacity-40 line-clamp-1 ml-3"><Linkify text={t.description} /></p>}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </motion.div>
                        )}

                        {view === 'calendar' && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full bento-card p-0 flex flex-col min-h-[600px] border-none shadow-none">
                                <div className="grid grid-cols-7 border-b border-zinc-900/5 bg-zinc-950/5">
                                    {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(d => <div key={d} className="p-3 text-center text-[9px] font-black opacity-30 uppercase">{d}</div>)}
                                </div>
                                <div className="grid grid-cols-7 grid-rows-6 flex-1 bg-zinc-950/5">
                                    {monthDays.map(day => {
                                        const dayTasks = tasks.filter(t => isSameDay(parseISO(t.dueDate), day));
                                        return (
                                            <div key={day.toString()} onDragOver={e => e.preventDefault()} onDrop={() => onDrop(day)} className={`p-2 border-r border-b border-zinc-900/5 transition-all min-h-[120px] ${!isSameDay(startOfMonth(day), startOfMonth(currentDate)) ? 'opacity-10' : ''}`}>
                                                <div className="flex justify-between items-center mb-2 font-black">
                                                    <span className={`text-[10px] ${isToday(day) ? 'bg-blue-600 text-white px-1.5 rounded' : 'opacity-30'}`}>{format(day, 'd')}</span>
                                                    {dayTasks.length > 0 && <span className="text-[8px] text-blue-500 uppercase">{dayTasks.length} ДЕЛ</span>}
                                                </div>
                                                <div className="space-y-1">
                                                    {dayTasks.map(t => <div key={t.id} draggable onDragStart={() => window.draggedTaskId = t.id} onClick={(e) => { e.stopPropagation(); setEditTask(t); }} className={`text-[8.5px] font-bold truncate px-2 py-0.5 rounded text-white/90 cursor-pointer shadow-sm ${t.completed ? 'opacity-40' : 'opacity-100'}`} style={{ backgroundColor: t.color || '#3b82f6' }}>{t.title}</div>)}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </motion.div>
                        )}

                        {view === 'team' && !viewingUser && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-4 gap-4">
                                {Object.entries(allUsers).map(([id, u]) => (
                                    <div key={id} onClick={() => setViewingUser({ ...u, id })} className="bento-card p-6 flex flex-col items-center cursor-pointer hover:border-blue-500/30 group transition-all border-[#cbd5e1] dark:border-white/5 shadow-sm">
                                        <div className="relative mb-3">
                                            <img src={u.avatar || 'https://via.placeholder.com/100'} className="w-14 h-14 rounded-2xl object-cover shadow-xl border border-white/5" />
                                            <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-zinc-900 ${u.status === 'online' ? 'bg-green-500' : 'bg-zinc-400'}`}></div>
                                        </div>
                                        <span className="font-black text-[13px]">{u.username}</span>
                                        <span className="text-[8px] uppercase tracking-widest opacity-30 mt-1">{u.role === 'admin' ? 'Администратор' : 'Участник'}</span>
                                        <button className="mt-4 p-2 w-full bg-blue-600/5 rounded-lg text-blue-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"><Eye size={14} /></button>
                                    </div>
                                ))}
                            </motion.div>
                        )}

                        {(view === 'profile' || viewingUser) && (
                            <div className="max-w-2xl mx-auto space-y-6 pt-10 pb-20 no-drag">
                                <div className="bento-card p-10 flex flex-col items-center relative border-[#cbd5e1] dark:border-white/5 shadow-md">
                                    {viewingUser && <button onClick={() => setViewingUser(null)} className="absolute top-6 left-6 p-2 bg-black/5 rounded-lg hover:bg-black/10 transition-colors"><ChevronLeft size={16} /></button>}
                                    <div className="relative group mb-6">
                                        <img src={(viewingUser ? viewingUser.avatar : editAvatar) || 'https://via.placeholder.com/100'} className="w-24 h-24 rounded-[1.8rem] object-cover border-4 border-white/5 shadow-2xl" />
                                        {!viewingUser && (
                                            <>
                                                <button onClick={() => fileInputRef.current.click()} className="absolute inset-0 bg-black/60 rounded-[1.8rem] opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-all"><Upload size={24} /></button>
                                                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => {
                                                    const f = e.target.files[0]; const r = new FileReader();
                                                    r.onloadend = () => { setEditAvatar(r.result); update(ref(db, `users/${user.uid}`), { avatar: r.result }); };
                                                    r.readAsDataURL(f);
                                                }} />
                                            </>
                                        )}
                                    </div>
                                    <input disabled={!!viewingUser} className="bg-transparent text-center font-black text-2xl outline-none mb-4 w-full disabled:opacity-100" value={viewingUser ? viewingUser.username : editUsername} onChange={e => setEditUsername(e.target.value)} />
                                    {!viewingUser && <button onClick={() => update(ref(db, `users/${user.uid}`), { username: editUsername })} className="bg-blue-600 p-3 px-8 rounded-xl text-[10px] font-black uppercase text-white shadow-lg shadow-blue-600/20 active:scale-95 transition-all">Сохранить</button>}
                                </div>

                                <div className="bento-card p-6 border-[#cbd5e1] dark:border-white/5 shadow-md">
                                    <div className="flex justify-between items-center mb-8">
                                        <h3 className="text-[10px] font-black uppercase opacity-40 tracking-widest leading-none">Коллекция #1</h3>
                                        <div className="px-3 py-1 bg-blue-600/10 rounded-full border border-blue-500/20 text-[9px] font-black text-blue-500">
                                            собрано: {Object.keys((viewingUser ? viewingUser.unlockedStickers : userData.unlockedStickers) || {}).length} / 8
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-4 gap-4">
                                        {[1, 2, 3, 4, 5, 6, 7, 8].map(n => {
                                            const unlocked = (viewingUser ? viewingUser.unlockedStickers : userData.unlockedStickers)?.[n];
                                            return (
                                                <div key={n} onClick={() => !viewingUser && unlocked && placeSticker(n)} className={`aspect-square rounded-[1.8rem] border flex items-center justify-center transition-all ${unlocked ? 'bg-zinc-800/10 border-blue-500/10 cursor-pointer hover:scale-105 active:scale-95 shadow-xl' : 'opacity-10 grayscale border-dashed border-zinc-700'}`}>
                                                    {unlocked ? <img src={`./collections/1/${n}.png`} className="w-12 h-12 object-contain p-1" /> : <Star size={20} />}
                                                </div>
                                            );
                                        })}
                                    </div>
                                    {!viewingUser && (
                                        <button onClick={unlockRandomSticker} className="w-full mt-8 p-4 bg-blue-600 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-white hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20">Открыть новый за сегодня</button>
                                    )}
                                </div>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </main>

            {/* MODALS */}
            {showAdd && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4 shadow-2xl" onClick={() => setShowAdd(false)}>
                    <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-zinc-900 border border-white/5 w-full max-w-md p-8 rounded-[2.5rem] shadow-2xl no-drag" onClick={e => e.stopPropagation()}>
                        <h2 className="font-black text-xl mb-6 text-white text-center uppercase tracking-tight">Новое дело</h2>
                        <div className="space-y-4">
                            <input autoFocus className="w-full bg-zinc-950 border border-zinc-800 p-4 rounded-2xl outline-none text-white text-sm font-bold" placeholder="Что нужно сделать?" value={newTitle} onChange={e => setNewTitle(e.target.value)} />
                            <textarea className="w-full bg-zinc-950 border border-zinc-800 p-4 rounded-2xl outline-none text-white text-[11px] h-32" placeholder="Описание и ссылки..." value={newDesc} onChange={e => setNewDesc(e.target.value)} />
                            <div className="flex gap-2.5 flex-wrap justify-center p-2 bg-black/20 rounded-2xl">
                                {TAG_COLORS.map(c => (
                                    <button key={c.name} onClick={() => setTaskColor(c.color)} className={`w-8 h-8 rounded-full border-2 transition-all ${taskColor === c.color ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-60'}`} style={{ backgroundColor: c.color === 'transparent' ? '#3f3f46' : c.color }}></button>
                                ))}
                            </div>
                            <button onClick={handleAddTask} className="w-full bg-blue-600 text-white p-4 rounded-[1.5rem] font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all active:scale-95 shadow-lg shadow-blue-500/20 mt-4">Готово</button>
                        </div>
                    </motion.div>
                </div>
            )}

            {editTask && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4" onClick={() => setEditTask(null)}>
                    <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-zinc-900 border border-white/5 w-full max-w-md p-8 rounded-[2.5rem] shadow-2xl no-drag" onClick={e => e.stopPropagation()}>
                        <h2 className="font-black text-xl mb-6 text-white text-center uppercase">Правка</h2>
                        <div className="space-y-4">
                            <input className="w-full bg-zinc-950 border border-zinc-800 p-4 rounded-2xl outline-none text-white text-sm font-bold" value={editTask.title} onChange={e => setEditTask({ ...editTask, title: e.target.value })} />
                            <textarea className="w-full bg-zinc-950 border border-zinc-800 p-4 rounded-2xl outline-none text-white text-[11px] h-32" value={editTask.description || ''} onChange={e => setEditTask({ ...editTask, description: e.target.value })} />
                            <div className="flex gap-2.5 flex-wrap justify-center p-2 bg-black/20 rounded-2xl">
                                {TAG_COLORS.map(c => (
                                    <button key={c.name} onClick={() => setEditTask({ ...editTask, color: c.color })} className={`w-8 h-8 rounded-full border-2 transition-all ${editTask.color === c.color ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-60'}`} style={{ backgroundColor: c.color === 'transparent' ? '#3f3f46' : c.color }}></button>
                                ))}
                            </div>
                            <div className="flex gap-3 mt-4">
                                <button onClick={() => remove(ref(db, `tasks/${editTask.id}`)).then(() => setEditTask(null))} className="w-14 h-14 flex items-center justify-center bg-red-600/10 text-red-500 rounded-2xl hover:bg-red-600 hover:text-white transition-all"><Trash2 size={24} /></button>
                                <button onClick={() => update(ref(db, `tasks/${editTask.id}`), { completed: !editTask.completed }).then(() => setEditTask(null))} className="w-14 h-14 flex items-center justify-center bg-blue-600/10 text-blue-500 rounded-2xl hover:bg-blue-600 hover:text-white transition-all"><CheckCircle2 size={24} /></button>
                                <button onClick={handleUpdateTask} className="flex-1 bg-blue-600 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-500/10">Сохранить</button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
