
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  Task, Message, ChatGroup, TaskStatus, User, GroupType, MessageType 
} from './types';
import { 
  Bell, LogOut, User as UserIcon, Camera, MessageSquare, 
  CheckSquare, ChevronLeft, Plus, X, Send, 
  Image as ImageIcon, Search, Trash2, Calendar, Clock, CheckCircle, 
  Circle, UserCheck, ShieldCheck, ArrowRight, RefreshCcw, Paperclip
} from 'lucide-react';
import ChatList from './components/ChatList';
import TaskManager from './components/TaskManager';
import ChatWindow from './components/ChatWindow';
import BottomNav from './components/BottomNav';
import Login from './components/Login';

// --- ARKAN BRANDING ---
const ARKAN_LOGO = () => (
  <div className="relative w-10 h-10 flex items-center justify-center">
    <div className="absolute w-8 h-8 border-2 border-arkanGold bg-white rotate-45 rounded-sm shadow-sm"></div>
    <div className="relative z-10 text-[10px] font-bold text-black leading-none flex flex-col items-center">
      <span className="mb-[-2px]">ARKAN</span>
      <span className="text-[8px] font-black">أركان</span>
    </div>
  </div>
);

// --- TEAM MEMBERS ---
export const ALL_TEAM_MEMBERS: User[] = [
  { id: 'u1', name: 'أنت (المسؤول)', email: 'admin@arkan.com' },
  { id: 'u2', name: 'أحمد كمال', email: 'ahmed@arkan.com' },
  { id: 'u3', name: 'سارة العامري', email: 'sara@arkan.com' },
  { id: 'u4', name: 'خالد منصور', email: 'khaled@arkan.com' },
  { id: 'u5', name: 'ليلى حسن', email: 'laila@arkan.com' },
];

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'chats' | 'tasks' | 'profile'>('chats');
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notifications, setNotifications] = useState<{id: string, text: string}[]>([]);
  const [groups, setGroups] = useState<ChatGroup[]>([
    { id: 'g1', name: 'غرفة عمليات أركان', type: GroupType.GROUP, lastMessage: 'نظام أركان نشط', memberIds: ALL_TEAM_MEMBERS.map(u => u.id) }
  ]);

  useEffect(() => {
    const u = localStorage.getItem('arkan_user'); if (u) setCurrentUser(JSON.parse(u));
    const g = localStorage.getItem('arkan_groups'); if (g) setGroups(JSON.parse(g));
    const t = localStorage.getItem('arkan_tasks'); if (t) setTasks(JSON.parse(t));
    const m = localStorage.getItem('arkan_messages'); if (m) setMessages(JSON.parse(m));
  }, []);

  useEffect(() => {
    if (currentUser) localStorage.setItem('arkan_user', JSON.stringify(currentUser));
    localStorage.setItem('arkan_groups', JSON.stringify(groups));
    localStorage.setItem('arkan_tasks', JSON.stringify(tasks));
    localStorage.setItem('arkan_messages', JSON.stringify(messages));
  }, [currentUser, groups, tasks, messages]);

  const addNotification = (text: string) => {
    const id = Date.now().toString();
    setNotifications(prev => [{id, text}, ...prev]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  const onSend = (text: string, options: any = {}) => {
    if (!selectedGroupId || !currentUser || (!text.trim() && !options.url)) return;
    const msg: Message = { 
      id: Date.now().toString(), 
      senderId: currentUser.id, 
      senderName: currentUser.name, 
      text, 
      mediaType: options.type || MessageType.TEXT, 
      mediaUrl: options.url, 
      fileName: options.fileName, 
      timestamp: Date.now(), 
      groupId: selectedGroupId 
    };
    setMessages(prev => [...prev, msg]);
    setGroups(groups.map(g => g.id === selectedGroupId ? {...g, lastMessage: text} : g));
  };

  const handleAddTask = (taskData: any) => {
    const newTask: Task = {
      ...taskData,
      id: Date.now().toString(),
      status: TaskStatus.PENDING,
      createdAt: Date.now()
    };
    setTasks(prev => [newTask, ...prev]);
    addNotification(`تم إسناد مهمة جديدة لـ: ${newTask.assignedTo.join(', ')}`);
  };

  const handleCreateGroup = (name: string, type: GroupType, members: string[]) => {
    const newGroup: ChatGroup = {
      id: 'g' + Date.now(),
      name,
      type,
      memberIds: members,
      lastMessage: 'تم إنشاء المجموعة بنجاح'
    };
    setGroups(prev => [newGroup, ...prev]);
    addNotification(`مجموعة جديدة: ${name}`);
  };

  if (!currentUser) return <Login onLogin={setCurrentUser} />;

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-white shadow-2xl relative overflow-hidden border-x border-black/5" dir="rtl">
      {/* Notifications Overlay */}
      <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] w-full max-w-[320px] pointer-events-none space-y-2">
        {notifications.map(n => (
          <div key={n.id} className="bg-black text-arkanGold p-4 rounded-2xl shadow-2xl border-r-4 border-arkanGold animate-in slide-in-from-top flex items-center gap-3">
            <Bell className="w-5 h-5 animate-bounce" />
            <p className="text-xs font-black">{n.text}</p>
          </div>
        ))}
      </div>

      <header className="bg-black text-white p-5 shadow-xl flex justify-between items-center z-10 border-b border-arkanGold/40 shrink-0">
        <div className="flex items-center gap-3">
          <ARKAN_LOGO />
          <div>
            <h1 className="text-xl font-black text-white leading-none">أركان</h1>
            <p className="text-[8px] text-arkanGold font-black uppercase tracking-[0.2em] mt-1">Operational Command</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => {if(confirm("هل تريد تسجيل الخروج؟")) setCurrentUser(null);}} className="text-white/40 hover:text-white transition">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-hidden relative bg-white">
        {selectedGroupId && activeTab === 'chats' ? (
          <ChatWindow 
            group={groups.find(g => g.id === selectedGroupId)!} 
            messages={messages.filter(m => m.groupId === selectedGroupId)} 
            onBack={() => setSelectedGroupId(null)} 
            onSend={onSend} 
            currentUserId={currentUser.id}
            onToggleMute={() => {}}
          />
        ) : activeTab === 'chats' ? (
          <ChatList 
            groups={groups} 
            onSelectGroup={setSelectedGroupId} 
            lastMessages={messages} 
            onAddGroup={handleCreateGroup} 
          />
        ) : activeTab === 'tasks' ? (
          <TaskManager 
            tasks={tasks} 
            onAddTask={handleAddTask} 
            onDeleteTask={(id) => setTasks(prev => prev.filter(t => t.id !== id))} 
            onUpdateStatus={(id, status) => setTasks(prev => prev.map(t => t.id === id ? {...t, status} : t))} 
          />
        ) : (
          <div className="p-10 flex flex-col items-center justify-center h-full space-y-8">
            <div className="w-40 h-40 border-8 border-arkanGold rotate-45 overflow-hidden shadow-2xl bg-white">
              <img src={currentUser.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${currentUser.name}`} className="-rotate-45 w-full h-full object-cover" />
            </div>
            <div className="text-center">
              <h2 className="text-3xl font-black text-black">{currentUser.name}</h2>
              <p className="text-black font-black uppercase tracking-widest text-xs mt-2 opacity-50">{currentUser.email}</p>
            </div>
            <div className="w-full bg-slate-50 p-6 rounded-[2.5rem] border border-black/5 flex justify-around">
               <div className="text-center">
                 <p className="text-[10px] font-black text-black/30 uppercase mb-1">المهام</p>
                 <p className="text-xl font-black text-black">{tasks.length}</p>
               </div>
               <div className="text-center">
                 <p className="text-[10px] font-black text-black/30 uppercase mb-1">المجموعات</p>
                 <p className="text-xl font-black text-black">{groups.length}</p>
               </div>
            </div>
            <button onClick={() => {if(confirm("هل تريد تسجيل الخروج؟")) setCurrentUser(null);}} className="w-full p-5 bg-black text-arkanGold rounded-[2rem] font-black border-b-4 border-arkanGold shadow-xl active:scale-95 transition-all flex items-center justify-center gap-3">
              <LogOut className="w-5 h-5" /> تسجيل الخروج الآمن
            </button>
          </div>
        )}
      </main>

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

export default App;
