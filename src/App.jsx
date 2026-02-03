import React, { useState, useEffect } from 'react';
import { auth, db } from './firebase';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { ref, onValue, push, set, update, remove } from 'firebase/database';
import { format, startOfWeek, addDays, isSameDay, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import {
  PlusIcon,
  TagIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  ArrowRightStartOnRectangleIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import toast, { Toaster } from 'react-hot-toast';

// --- КОМПОНЕНТ АВТОРИЗАЦИИ ---
function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Обрезаем лишние пробелы в почте
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      console.error("Firebase Login Error:", error.code, error.message);
      toast.error('Ошибка входа: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-[#0f0f1a] p-4 text-white">
      <div className="glass p-8 rounded-3xl w-full max-w-md animate-slide">
        <h1 className="text-3xl font-bold mb-6 text-center bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent leading-relaxed">
          Задачник 2.0
        </h1>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1 ml-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#1a1a2e] border border-gray-700 rounded-xl px-4 py-3 focus:border-purple-500 transition-colors outline-none"
              placeholder="vash@email.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1 ml-1">Пароль</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#1a1a2e] border border-gray-700 rounded-xl px-4 py-3 focus:border-purple-500 transition-colors outline-none"
              placeholder="••••••••"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 py-3 rounded-xl font-bold transition-all transform hover:scale-[1.02] active:scale-95 flex justify-center items-center gap-2"
          >
            {loading ? 'Вход...' : 'Войти в систему'}
          </button>
        </form>
      </div>
    </div>
  );
}

// --- ОСНОВНОЕ ПРИЛОЖЕНИЕ ---
export default function App() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState('user');
  const [tasks, setTasks] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState(new Date());

  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    dueDate: format(new Date(), 'yyyy-MM-dd'),
    tags: []
  });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        // Проверяем оба варианта (users и user) на всякий случай
        onValue(ref(db, `users/${u.uid}/role`), (snap) => {
          if (snap.val()) {
            setRole(snap.val().toLowerCase());
          } else {
            onValue(ref(db, `user/${u.uid}/role`), (s) => {
              setRole(s.val() ? s.val().toLowerCase() : 'user');
            });
          }
        });

        onValue(ref(db, 'tasks'), (snap) => {
          const data = snap.val();
          if (data) {
            const list = Object.entries(data).map(([id, val]) => ({ id, ...val }));
            setTasks(list);
          } else {
            setTasks([]);
          }
        });
      }
    });
    return unsub;
  }, []);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.title) return;

    try {
      const tasksRef = ref(db, 'tasks');
      const newTaskRef = push(tasksRef);
      await set(newTaskRef, {
        ...newTask,
        completed: false,
        createdAt: Date.now(),
        createdBy: user.uid
      });

      toast.success('Задача добавлена!');
      setShowAddModal(false);
      setNewTask({
        title: '',
        description: '',
        dueDate: format(new Date(), 'yyyy-MM-dd'),
        tags: []
      });

      if (window.electronAPI) {
        window.electronAPI.showNotification({
          title: 'Задачник',
          body: `Новая задача: ${newTask.title}`
        });
      }
    } catch (error) {
      toast.error('Ошибка: ' + error.message);
    }
  };

  const toggleTask = (taskId, status) => {
    update(ref(db, `tasks/${taskId}`), { completed: !status });
    toast.success(!status ? 'Выполнено! 🎉' : 'Вернули в работу');
  };

  const deleteTask = (taskId) => {
    if (confirm('Удалить задачу?')) {
      remove(ref(db, `tasks/${taskId}`));
      toast.success('Удалено');
    }
  };

  if (!user) return (
    <>
      <Toaster position="bottom-right" toastOptions={{ style: { background: '#1a1a2e', color: '#fff', border: '1px solid #3b3b5c' } }} />
      <Login />
    </>
  );

  const weekDays = Array.from({ length: 7 }, (_, i) =>
    addDays(startOfWeek(new Date(), { weekStartsOn: 1 }), i)
  );

  const filteredTasks = tasks.filter(t =>
    isSameDay(parseISO(t.dueDate), selectedDay)
  );

  return (
    <div className="flex h-screen bg-[#0f0f1a] overflow-hidden text-white">
      <Toaster position="bottom-right" toastOptions={{ style: { background: '#1a1a2e', color: '#fff', border: '1px solid #3b3b5c' } }} />

      {/* SIDEBAR */}
      <div className="w-20 lg:w-64 border-r border-gray-800 flex flex-col items-center lg:items-start p-4 py-8 drag-region">
        <div className="flex items-center gap-3 mb-10 no-drag">
          <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-purple-500/20">З</div>
          <span className="text-xl font-bold hidden lg:block">Задачник</span>
        </div>

        <nav className="w-full space-y-2 no-drag">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-purple-600/10 text-purple-400 font-medium">
            <CalendarIcon className="w-6 h-6" />
            <span className="hidden lg:block">Календарь</span>
          </button>
        </nav>

        <div className="mt-auto w-full no-drag">
          <div className="p-4 glass rounded-2xl mb-4 hidden lg:block overflow-hidden">
            <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-2">Аккаунт</p>
            <p className="font-medium truncate text-sm">{user.email}</p>
            <p className="text-xs text-purple-400 capitalize">{role}</p>
          </div>
          <button
            onClick={() => signOut(auth)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition-colors"
          >
            <ArrowRightStartOnRectangleIcon className="w-6 h-6" />
            <span className="hidden lg:block">Выйти</span>
          </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col h-full bg-[#0f0f1a]/50">

        <header className="p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">{format(selectedDay, 'd MMMM', { locale: ru })}</h2>
            <p className="text-gray-500">{format(selectedDay, 'EEEE', { locale: ru })}</p>
          </div>

          {role === 'admin' && (
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-2xl flex items-center gap-2 font-bold transition-all shadow-lg shadow-purple-500/20 no-drag"
            >
              <PlusIcon className="w-6 h-6" />
              Добавить задачу
            </button>
          )}
        </header>

        <div className="px-6 mb-8 flex gap-3 overflow-x-auto pb-2 no-drag">
          {weekDays.map(day => (
            <button
              key={day.toISOString()}
              onClick={() => setSelectedDay(day)}
              className={`flex-none w-24 h-28 rounded-2xl flex flex-col items-center justify-center border transition-all ${isSameDay(day, selectedDay)
                ? 'bg-purple-600 border-purple-400 shadow-lg shadow-purple-500/30'
                : 'glass border-transparent hover:border-gray-700'
                }`}
            >
              <span className={`text-xs uppercase font-bold mb-1 ${isSameDay(day, selectedDay) ? 'text-purple-200' : 'text-gray-500'}`}>
                {format(day, 'eee', { locale: ru })}
              </span>
              <span className="text-2xl font-bold">{format(day, 'd')}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 px-6 overflow-y-auto pb-10 space-y-4 no-drag">
          {filteredTasks.length > 0 ? (
            filteredTasks.map(task => (
              <div
                key={task.id}
                className={`glass glass-hover p-5 rounded-3xl flex items-start gap-4 group animate-slide ${task.completed ? 'opacity-50' : ''}`}
              >
                <button
                  onClick={() => toggleTask(task.id, task.completed)}
                  className={`mt-1 flex-none w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${task.completed ? 'bg-green-500 border-green-500 scale-110' : 'border-gray-600 hover:border-purple-500'
                    }`}
                >
                  {task.completed && <CheckCircleIcon className="w-6 h-6 text-white" />}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-4">
                    <h3 className={`text-lg font-bold truncate ${task.completed ? 'line-through text-gray-500' : 'text-white'}`}>
                      {task.title}
                    </h3>
                    <div className="flex items-center gap-2">
                      {role === 'admin' && (
                        <button onClick={() => deleteTask(task.id)} className="text-gray-600 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <TrashIcon className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {task.description && (
                    <div className="mt-2 text-gray-400 text-sm whitespace-pre-wrap leading-relaxed max-w-2xl bg-[#1a1a2e]/50 p-3 rounded-xl border border-white/5">
                      {task.description}
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2">
                    <div className="flex items-center gap-1.5 px-3 py-1 bg-gray-800 rounded-full text-xs text-gray-400 uppercase tracking-wider font-bold">
                      <ClockIcon className="w-4 h-4" />
                      {format(parseISO(task.dueDate), 'd MMM', { locale: ru })}
                    </div>
                    {task.tags?.map((t, idx) => (
                      <span key={idx} className="px-3 py-1 bg-purple-600/20 text-purple-400 text-xs rounded-full uppercase tracking-wider font-bold">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-gray-600 gap-4">
              <CalendarIcon className="w-16 h-16 opacity-20" />
              <p className="text-lg">Задач на этот день нет</p>
            </div>
          )}
        </div>
      </main>

      {/* MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0f0f1a]/80 backdrop-blur-sm" onClick={() => setShowAddModal(false)}></div>
          <div className="glass p-8 rounded-[2rem] w-full max-w-2xl relative animate-slide no-drag shadow-2xl">
            <h2 className="text-2xl font-bold mb-6">Новое задание</h2>
            <form onSubmit={handleAddTask} className="space-y-4">
              <div>
                <input
                  autoFocus
                  type="text"
                  placeholder="Название задачи..."
                  value={newTask.title}
                  onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                  className="w-full bg-[#1a1a2e] border border-gray-700 rounded-2xl px-5 py-4 text-lg focus:border-purple-500 transition-all outline-none"
                  required
                />
              </div>
              <div>
                <textarea
                  placeholder="Описание или текст поста..."
                  rows="6"
                  value={newTask.description}
                  onChange={e => setNewTask({ ...newTask, description: e.target.value })}
                  className="w-full bg-[#1a1a2e] border border-gray-700 rounded-2xl px-5 py-4 focus:border-purple-500 transition-all outline-none resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-500 uppercase font-bold mb-2 block ml-1">Дедлайн</label>
                  <input
                    type="date"
                    value={newTask.dueDate}
                    onChange={e => setNewTask({ ...newTask, dueDate: e.target.value })}
                    className="w-full bg-[#1a1a2e] border border-gray-700 rounded-2xl px-5 py-4 focus:border-purple-500 transition-all outline-none text-white scheme-dark"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase font-bold mb-2 block ml-1">Теги</label>
                  <input
                    type="text"
                    placeholder="Urgent, Посты..."
                    onChange={e => setNewTask({ ...newTask, tags: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                    className="w-full bg-[#1a1a2e] border border-gray-700 rounded-2xl px-5 py-4 focus:border-purple-500 transition-all outline-none"
                  />
                </div>
              </div>
              <div className="flex gap-4 mt-8">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-gray-800 hover:bg-gray-700 py-4 rounded-2xl font-bold transition-all"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-purple-600 hover:bg-purple-700 py-4 rounded-2xl font-bold transition-all shadow-lg shadow-purple-500/20"
                >
                  Создать
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
