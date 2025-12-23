import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Header } from '../../layout/Header';
import { CommercialDashboard } from './CommercialDashboard';
import { CRMKanban } from './CRMKanban';
import { MessageSquare, Calendar as CalendarIcon, Send, Search, MoreVertical, Phone, Video, Paperclip } from 'lucide-react';
import { MOCK_CHATS } from '../../../constants';

const AgendaView = () => {
    const hours = Array.from({ length: 11 }, (_, i) => i + 8); // 8h to 18h

    return (
        <div className="flex gap-6 h-full">
            <div className="flex-1 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-semibold text-dark">Agenda do Dia</h3>
                    <div className="flex gap-2 text-sm text-secondary">
                        <button className="px-3 py-1 bg-gray-100 rounded hover:bg-gray-200">Hoje</button>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4">
                    <div className="grid grid-cols-[60px_1fr] gap-4">
                        {hours.map(hour => (
                            <React.Fragment key={hour}>
                                <div className="text-xs text-gray-400 text-right pt-2 relative">
                                    {hour}:00
                                </div>
                                <div className="border-t border-gray-100 min-h-[60px] relative group">
                                    {/* Mock Appointment */}
                                    {hour === 10 && (
                                        <div className="absolute top-2 left-0 right-4 bg-blue-50 border-l-4 border-blue-500 p-2 rounded text-xs cursor-pointer hover:shadow-md transition-shadow">
                                            <p className="font-bold text-blue-900">Maria Silva</p>
                                            <p className="text-blue-700">Exame de Vista</p>
                                        </div>
                                    )}
                                    {hour === 14 && (
                                        <div className="absolute top-10 left-0 right-4 bg-emerald-50 border-l-4 border-emerald-500 p-2 rounded text-xs cursor-pointer hover:shadow-md transition-shadow">
                                            <p className="font-bold text-emerald-900">João Souza</p>
                                            <p className="text-emerald-700">Retirada de Óculos</p>
                                        </div>
                                    )}
                                    <div className="hidden group-hover:flex absolute right-4 top-1/2 -translate-y-1/2">
                                        <button className="text-primary text-xs bg-white border border-primary px-2 py-1 rounded shadow-sm">+ Agendar</button>
                                    </div>
                                </div>
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            </div>
            
            <div className="w-80 space-y-4">
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                    <h4 className="font-medium text-dark mb-4">Próximos</h4>
                     <div className="space-y-3">
                        <div className="flex gap-3 items-start pb-3 border-b border-gray-50">
                            <div className="bg-blue-100 text-blue-600 p-2 rounded-lg">
                                <span className="text-xs font-bold block text-center">10</span>
                                <span className="text-xs block text-center">OUT</span>
                            </div>
                            <div>
                                <p className="font-medium text-sm text-dark">Maria Silva</p>
                                <p className="text-xs text-secondary">10:00 - Exame</p>
                            </div>
                        </div>
                         <div className="flex gap-3 items-start">
                            <div className="bg-emerald-100 text-emerald-600 p-2 rounded-lg">
                                <span className="text-xs font-bold block text-center">10</span>
                                <span className="text-xs block text-center">OUT</span>
                            </div>
                            <div>
                                <p className="font-medium text-sm text-dark">João Souza</p>
                                <p className="text-xs text-secondary">14:30 - Retirada</p>
                            </div>
                        </div>
                     </div>
                </div>
            </div>
        </div>
    );
}

const ChatView = () => {
    const [activeChat, setActiveChat] = React.useState(MOCK_CHATS[0]);
    const [messageInput, setMessageInput] = React.useState("");

    return (
    <div className="flex h-[calc(100vh-180px)] bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        {/* Sidebar */}
        <div className="w-80 border-r border-gray-100 bg-gray-50 flex flex-col">
            <div className="p-4 border-b border-gray-100 bg-white">
                 <div className="relative">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input type="text" placeholder="Buscar conversas..." className="w-full pl-9 pr-4 py-2 bg-gray-100 rounded-lg text-sm outline-none focus:ring-1 focus:ring-primary" />
                </div>
            </div>
            <div className="flex-1 overflow-y-auto">
                {MOCK_CHATS.map(contact => (
                    <div 
                        key={contact.id} 
                        onClick={() => setActiveChat(contact)}
                        className={`flex items-center gap-3 p-4 cursor-pointer transition-colors border-b border-gray-100/50 hover:bg-gray-100 ${activeChat.id === contact.id ? 'bg-primary/5 border-l-4 border-l-primary' : ''}`}
                    >
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold flex-shrink-0">
                            {contact.avatar}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-baseline">
                                <p className="text-sm font-semibold text-dark truncate">{contact.name}</p>
                                <span className="text-[10px] text-gray-400">{contact.time}</span>
                            </div>
                            <p className="text-xs text-secondary truncate">{contact.lastMessage}</p>
                        </div>
                        {contact.unread > 0 && (
                            <span className="w-5 h-5 bg-emerald-500 rounded-full text-[10px] text-white flex items-center justify-center font-bold">
                                {contact.unread}
                            </span>
                        )}
                    </div>
                ))}
            </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-[#e5ddd5]/10">
            {/* Chat Header */}
            <div className="h-16 border-b border-gray-100 bg-white flex items-center justify-between px-6">
                <div className="flex items-center gap-3">
                     <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                        {activeChat.avatar}
                    </div>
                    <div>
                        <h3 className="font-semibold text-dark text-sm">{activeChat.name}</h3>
                        <span className="text-xs text-emerald-500 flex items-center gap-1">● Online</span>
                    </div>
                </div>
                <div className="flex items-center gap-4 text-gray-400">
                    <Search className="w-5 h-5 cursor-pointer hover:text-dark" />
                    <MoreVertical className="w-5 h-5 cursor-pointer hover:text-dark" />
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] bg-opacity-5">
                <div className="flex justify-center">
                    <span className="bg-gray-200 text-gray-600 text-[10px] px-2 py-1 rounded-lg uppercase font-medium">Hoje</span>
                </div>
                
                <div className="flex justify-start">
                    <div className="bg-white p-3 rounded-tr-xl rounded-br-xl rounded-bl-xl shadow-sm max-w-[70%]">
                        <p className="text-sm text-dark">Olá, bom dia! Gostaria de saber se meus óculos já estão prontos.</p>
                        <span className="text-[10px] text-gray-400 block text-right mt-1">10:30</span>
                    </div>
                </div>

                <div className="flex justify-end">
                    <div className="bg-emerald-100 p-3 rounded-tl-xl rounded-br-xl rounded-bl-xl shadow-sm max-w-[70%]">
                        <p className="text-sm text-emerald-900">Olá {activeChat.name}! Verifiquei aqui e eles acabaram de chegar do laboratório. Já pode vir buscar!</p>
                        <span className="text-[10px] text-emerald-700 block text-right mt-1">10:35</span>
                    </div>
                </div>
            </div>

            {/* Input */}
            <div className="p-4 bg-white border-t border-gray-100">
                <div className="flex items-center gap-2">
                    <button className="p-2 text-gray-400 hover:text-dark rounded-full hover:bg-gray-100">
                        <Paperclip className="w-5 h-5" />
                    </button>
                    <input 
                        type="text" 
                        placeholder="Digite uma mensagem" 
                        className="flex-1 bg-gray-100 text-sm px-4 py-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary"
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        onKeyDown={(e) => {
                             if(e.key === 'Enter') setMessageInput('');
                        }}
                    />
                    <button className="p-3 bg-primary text-white rounded-lg hover:bg-primary-dark shadow-sm">
                        <Send className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    </div>
    );
};

export const CommercialModule = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'dashboard';

  const tabs = [
    { id: 'dashboard', label: 'Visão Geral' },
    { id: 'pipelines', label: 'Pipelines (CRM)' },
    { id: 'agenda', label: 'Agenda' },
    { id: 'chat', label: 'Chat (WhatsApp)' },
  ];

  return (
    <>
      <Header title="Comercial" />
      <div className="p-8 h-[calc(100vh-80px)] flex flex-col">
        <div className="flex border-b border-gray-200 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSearchParams({ tab: tab.id })}
              className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
                activeTab === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-secondary hover:text-dark hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto">
            {activeTab === 'dashboard' && <CommercialDashboard />}
            {activeTab === 'pipelines' && <CRMKanban />}
            {activeTab === 'agenda' && <AgendaView />}
            {activeTab === 'chat' && <ChatView />}
        </div>
      </div>
    </>
  );
};