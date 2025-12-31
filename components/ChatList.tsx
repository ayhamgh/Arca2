
import React, { useState } from 'react';
import { ChatGroup, Message, GroupType, User } from '../types';
import { Users, ChevronLeft, Plus, X, User as UserIcon } from 'lucide-react';
import { ALL_TEAM_MEMBERS } from '../App';

interface ChatListProps {
  groups: ChatGroup[];
  onSelectGroup: (id: string) => void;
  lastMessages: Message[];
  onAddGroup: (name: string, type: GroupType, members: string[]) => void;
}

const ChatList: React.FC<ChatListProps> = ({ groups, onSelectGroup, lastMessages, onAddGroup }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalStep, setModalStep] = useState<'type' | 'details'>('type');
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (newGroupName.trim() && selectedMembers.length > 0) {
      onAddGroup(newGroupName, GroupType.GROUP, selectedMembers);
      resetModal();
    }
  };

  const resetModal = () => {
    setNewGroupName('');
    setSelectedMembers([]);
    setShowAddModal(false);
    setModalStep('type');
  };

  const toggleMember = (id: string) => {
    setSelectedMembers(prev => 
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    );
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-4 flex justify-between items-center border-b border-black/5">
        <h2 className="text-[10px] font-black text-black uppercase tracking-[0.2em]">قنوات التواصل</h2>
        <button onClick={() => setShowAddModal(true)} className="w-10 h-10 bg-black text-arkanGold rounded-2xl flex items-center justify-center border-b-2 border-arkanGold">
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {groups.map(group => {
          const groupLastMsg = lastMessages.filter(m => m.groupId === group.id).pop();
          return (
            <div key={group.id} onClick={() => onSelectGroup(group.id)} className="flex items-center gap-4 p-5 bg-white rounded-[2.5rem] border border-black/5 hover:border-arkanGold transition-all cursor-pointer shadow-sm group">
              <div className="w-14 h-14 bg-black text-arkanGold rounded-2xl flex items-center justify-center font-black rotate-45 group-hover:rotate-0 transition-all border border-arkanGold/20">
                <span className="-rotate-45 group-hover:rotate-0 transition-all text-xl">{group.name[0]}</span>
              </div>
              <div className="flex-1">
                <h3 className="font-black text-black text-base">{group.name}</h3>
                <p className="text-xs text-black/40 truncate font-bold mt-1">
                  {groupLastMsg ? `${groupLastMsg.senderName}: ${groupLastMsg.text}` : group.lastMessage}
                </p>
              </div>
              <ChevronLeft className="text-black/10 group-hover:text-black transition" />
            </div>
          );
        })}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-6 backdrop-blur-md">
          <div className="bg-white w-full max-w-sm rounded-[3rem] p-8 shadow-2xl relative border-t-8 border-arkanGold animate-in zoom-in-95">
            <button onClick={resetModal} className="absolute top-6 left-6 text-black opacity-20">
               <X className="w-6 h-6" />
            </button>
            
            {modalStep === 'type' ? (
              <div className="space-y-6 text-center">
                <h3 className="text-xl font-black text-black">بدء محادثة جديدة</h3>
                <div className="grid gap-4">
                  <button onClick={() => setModalStep('details')} className="p-6 bg-slate-50 rounded-3xl flex items-center gap-4 hover:bg-arkanGold/10 transition border border-black/5">
                    <Users className="w-8 h-8 text-black" />
                    <div className="text-right">
                      <p className="font-black text-black">إنشاء مجموعة فريق</p>
                      <p className="text-[10px] text-black/40 font-bold">للتواصل مع عدة أعضاء</p>
                    </div>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateGroup} className="space-y-5">
                <h3 className="text-xl font-black text-black text-center">تفاصيل المجموعة</h3>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-black uppercase tracking-widest mr-2">اسم المجموعة</label>
                  <input required autoFocus placeholder="مثال: فريق التصميم" value={newGroupName} onChange={e=>setNewGroupName(e.target.value)} className="w-full bg-slate-50 p-4 rounded-2xl border border-black/10 font-black text-black outline-none" />
                </div>
                
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-black uppercase tracking-widest mr-2">اختر الأعضاء</label>
                  <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                    {ALL_TEAM_MEMBERS.map(user => (
                      <button key={user.id} type="button" onClick={() => toggleMember(user.id)} className={`w-full p-3 rounded-2xl flex items-center gap-3 transition-all border ${selectedMembers.includes(user.id) ? 'bg-black text-arkanGold border-black' : 'bg-slate-50 text-black border-black/5'}`}>
                        <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-black text-[10px] border border-black/10">
                          {user.name[0]}
                        </div>
                        <span className="text-xs font-black">{user.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <button type="submit" className="w-full bg-black text-arkanGold p-5 rounded-2xl font-black text-lg border-b-4 border-arkanGold shadow-xl">
                  تأكيد الإنشاء
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatList;
