
import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, Plus, HelpCircle, Check, AlertTriangle, Info, CheckCircle, X } from 'lucide-react';
import { Button } from '../ui/Button';

interface HeaderProps {
  title: string;
}

interface Notification {
    id: number;
    title: string;
    message: string;
    time: string;
    type: 'warning' | 'success' | 'info' | 'error';
    read: boolean;
}

const MOCK_NOTIFICATIONS: Notification[] = [
    { id: 1, title: 'Estoque Baixo', message: 'Lente Hoya BlueControl atingiu o estoque mínimo (2 un).', time: '10 min atrás', type: 'warning', read: false },
    { id: 2, title: 'Nova Venda', message: 'Venda #4829 realizada por Maria Silva.', time: '1h atrás', type: 'success', read: false },
    { id: 3, title: 'Boleto Vencendo', message: 'Conta de Energia vence hoje.', time: '3h atrás', type: 'error', read: false },
    { id: 4, title: 'Meta Atingida', message: 'Parabéns! A meta diária foi batida.', time: 'Ontem', type: 'info', read: true },
];

export const Header: React.FC<HeaderProps> = ({ title }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
  const notificationRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Fecha o menu ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAllAsRead = () => {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const getIcon = (type: string) => {
      switch (type) {
          case 'warning': return <AlertTriangle className="w-4 h-4 text-amber-500" />;
          case 'success': return <CheckCircle className="w-4 h-4 text-emerald-500" />;
          case 'error': return <AlertTriangle className="w-4 h-4 text-rose-500" />;
          default: return <Info className="w-4 h-4 text-blue-500" />;
      }
  };

  const getBgColor = (type: string) => {
      switch (type) {
          case 'warning': return 'bg-amber-50';
          case 'success': return 'bg-emerald-50';
          case 'error': return 'bg-rose-50';
          default: return 'bg-blue-50';
      }
  };

  return (
    <header className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-200/60 px-8 flex items-center justify-between sticky top-0 z-40 transition-all">
      <div className="flex flex-col justify-center">
        <h1 className="text-xl font-bold text-gray-800 tracking-tight">{title}</h1>
        <p className="text-xs text-gray-500 hidden md:block">Bem-vindo ao painel de controle</p>
      </div>

      <div className="flex items-center gap-4">
        {/* Search Bar */}
        <div className="relative hidden md:block group">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 group-focus-within:text-primary transition-colors" />
          <input 
            type="text" 
            placeholder="Buscar clientes, pedidos..." 
            className="pl-10 pr-4 py-2 bg-gray-50 border border-transparent hover:border-gray-200 focus:border-primary/30 rounded-full text-sm text-gray-700 focus:outline-none focus:ring-4 focus:ring-primary/10 w-64 transition-all"
          />
        </div>

        <div className="h-6 w-px bg-gray-200 mx-2 hidden md:block"></div>

        {/* Actions */}
        <button className="relative p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all" title="Ajuda">
          <HelpCircle className="w-5 h-5" />
        </button>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notificationRef}>
            <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative p-2 rounded-full transition-all ${showNotifications ? 'bg-primary/10 text-primary' : 'text-gray-400 hover:text-primary hover:bg-primary/5'}`}
            >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white animate-pulse"></span>
                )}
            </button>

            {/* Menu */}
            {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 md:w-96 bg-white rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] border border-gray-100 overflow-hidden transform origin-top-right transition-all animate-fade-in z-50">
                    <div className="p-4 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
                        <div>
                            <h3 className="font-semibold text-gray-800">Notificações</h3>
                            <p className="text-xs text-gray-500">{unreadCount} não lidas</p>
                        </div>
                        {unreadCount > 0 && (
                            <button 
                                onClick={markAllAsRead}
                                className="text-xs font-medium text-primary hover:text-primary-dark flex items-center gap-1 hover:underline"
                            >
                                <Check className="w-3 h-3" />
                                Marcar lidas
                            </button>
                        )}
                    </div>
                    
                    <div className="max-h-[320px] overflow-y-auto scrollbar-hide">
                        {notifications.length === 0 ? (
                            <div className="p-8 text-center text-gray-400">
                                <Bell className="w-8 h-8 mx-auto mb-2 opacity-20" />
                                <p className="text-sm">Sem novas notificações</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-50">
                                {notifications.map((notif) => (
                                    <div 
                                        key={notif.id} 
                                        className={`p-4 flex gap-3 hover:bg-gray-50 transition-colors cursor-pointer group relative ${!notif.read ? 'bg-blue-50/30' : ''}`}
                                    >
                                        <div className={`mt-1 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${getBgColor(notif.type)}`}>
                                            {getIcon(notif.type)}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-start mb-1">
                                                <h4 className={`text-sm ${!notif.read ? 'font-semibold text-gray-900' : 'font-medium text-gray-600'}`}>
                                                    {notif.title}
                                                </h4>
                                                <span className="text-[10px] text-gray-400 whitespace-nowrap ml-2">{notif.time}</span>
                                            </div>
                                            <p className="text-xs text-gray-500 leading-relaxed">{notif.message}</p>
                                        </div>
                                        {!notif.read && (
                                            <div className="absolute right-4 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    
                    <div className="p-3 border-t border-gray-50 bg-gray-50/30 text-center">
                        <button className="text-xs font-medium text-gray-500 hover:text-primary transition-colors">
                            Ver histórico completo
                        </button>
                    </div>
                </div>
            )}
        </div>

        <Button size="sm" className="gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/30">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Nova Venda</span>
        </Button>
      </div>
    </header>
  );
};
