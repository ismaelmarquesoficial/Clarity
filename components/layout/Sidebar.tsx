
import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
    LayoutDashboard, 
    Users, 
    Wallet, 
    Settings, 
    LogOut, 
    Package, 
    ChevronLeft,
    ChevronRight,
    ChevronDown,
    Circle,
    BarChart2,
    Database,
    Shield,
    Lock
} from 'lucide-react';
import { AppModule } from '../../types';

interface SidebarProps {
  isCollapsed: boolean;
  toggleSidebar: () => void;
  type?: 'tenant' | 'admin';
}

interface NavItem {
    icon: React.ElementType;
    label: string;
    path: string;
    submenu?: { label: string; param: string }[];
}

const Logo = ({ isCollapsed, type }: { isCollapsed: boolean, type: string }) => (
  <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3 px-2'} mb-8 transition-all duration-300`}>
    <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-white shadow-glow flex-shrink-0 ${type === 'admin' ? 'bg-gradient-to-br from-indigo-600 to-slate-800' : 'bg-gradient-to-br from-primary to-primary-dark'}`}>
        <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 21a9 9 0 000-18h.01a9 9 0 000 18H12zM9 9a3 3 0 013-3m0 12a3 3 0 01-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
    </div>
    {!isCollapsed && (
        <span className="text-xl font-bold text-white tracking-tight whitespace-nowrap overflow-hidden transition-all duration-300">
            {type === 'admin' ? 'Clarity Admin' : 'Clarity'}
        </span>
    )}
  </div>
);

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, toggleSidebar, type = 'tenant' }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, userData } = useAuth(); // Acesso aos dados do usuário e função logout
  
  const [openMenu, setOpenMenu] = useState<string | null>(() => {
      const path = location.pathname;
      if (path.includes('/comercial')) return '/comercial';
      if (path.includes('/financeiro')) return '/financeiro';
      if (path.includes('/gestao')) return '/gestao';
      return null;
  });

  useEffect(() => {
      const path = location.pathname;
      if (path.includes('/comercial')) setOpenMenu('/comercial');
      else if (path.includes('/financeiro')) setOpenMenu('/financeiro');
      else if (path.includes('/gestao')) setOpenMenu('/gestao');
  }, [location.pathname]);

  const toggleSubmenu = (path: string) => {
    if (isCollapsed) return;
    setOpenMenu(prev => prev === path ? null : path);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Mapeamento de rotas para IDs de permissão
  const PATH_PERMISSION_MAP: Record<string, AppModule> = {
      '/comercial': 'commercial',
      '/financeiro': 'financial',
      '/gestao': 'management',
      '/configuracoes': 'settings'
  };

  // Função para verificar se o item está bloqueado
  const isItemLocked = (path: string) => {
      // Se for sidebar do SuperAdmin (SaaS Owner), não bloqueia nada
      if (type === 'admin') return false;
      
      // Admin da Ótica (Tenant Admin) tem acesso a tudo
      if (userData?.role === 'tenant_admin' || userData?.role === 'superadmin') return false;

      // Home/Visão Geral é liberada para todos
      if (path === '/') return false;

      const requiredPermission = PATH_PERMISSION_MAP[path];
      
      // Se não tem mapeamento (rota pública ou desconhecida), não bloqueia
      if (!requiredPermission) return false;

      // Se o usuário não tem a permissão no array, bloqueia
      return !userData?.permissions?.includes(requiredPermission);
  };

  const tenantNavItems: NavItem[] = [
    { 
        icon: LayoutDashboard, 
        label: 'Visão Geral', 
        path: '/' 
    },
    { 
        icon: Users, 
        label: 'Comercial', 
        path: '/comercial',
        submenu: [
            { label: 'Dashboard', param: 'dashboard' },
            { label: 'Pipelines (CRM)', param: 'pipelines' },
            { label: 'Agenda', param: 'agenda' },
            { label: 'Chat', param: 'chat' }
        ]
    },
    { 
        icon: Wallet, 
        label: 'Financeiro', 
        path: '/financeiro',
        submenu: [
            { label: 'Visão Geral', param: 'dashboard' },
            { label: 'A Pagar', param: 'ap' },
            { label: 'A Receber', param: 'ar' },
            { label: 'DRE', param: 'relatorios' }
        ]
    },
    { 
        icon: Package, 
        label: 'Gestão', 
        path: '/gestao',
        submenu: [
            { label: 'Estoque', param: 'estoque' },
            { label: 'Equipe', param: 'equipe' },
            { label: 'Processos', param: 'processos' }
        ]
    },
    { 
        icon: Settings, 
        label: 'Configurações', 
        path: '/configuracoes' 
    },
  ];

  const adminNavItems: NavItem[] = [
    { 
        icon: BarChart2, 
        label: 'Dashboard SaaS', 
        path: '/admin/dashboard' 
    },
    { 
        icon: Database, 
        label: 'Tenants', 
        path: '/admin/tenants' 
    },
    { 
        icon: Shield, 
        label: 'Administradores', 
        path: '/admin/users' 
    },
    { 
        icon: Settings, 
        label: 'Configurações', 
        path: '/admin/settings' 
    },
  ];

  const currentNavItems = type === 'admin' ? adminNavItems : tenantNavItems;

  const handleItemClick = (item: NavItem, isLocked: boolean, e: React.MouseEvent) => {
     if (isLocked) {
         e.preventDefault();
         return;
     }

     if (item.submenu) {
         e.preventDefault();
         if (isCollapsed) {
             toggleSidebar();
             setTimeout(() => setOpenMenu(item.path), 100);
         } else {
             toggleSubmenu(item.path);
         }
         navigate(item.path);
     } else {
         if (!isCollapsed) {
             setOpenMenu(null);
         }
     }
  };

  return (
    <aside 
        className={`bg-dark h-screen fixed left-0 top-0 text-slate-400 flex flex-col border-r border-slate-800 z-50 transition-all duration-300 ease-in-out ${
            isCollapsed ? 'w-20' : 'w-64'
        }`}
    >
      <div className="p-4 flex-1 flex flex-col overflow-y-auto scrollbar-hide">
        <Logo isCollapsed={isCollapsed} type={type} />
        
        <div className="flex-1">
            {!isCollapsed && <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">Menu</p>}
            
            <nav className="space-y-1">
            {currentNavItems.map((item) => {
                const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
                const isOpen = openMenu === item.path;
                const hasSubmenu = item.submenu && item.submenu.length > 0;
                
                // Verifica bloqueio
                const locked = isItemLocked(item.path);

                return (
                    <div key={item.path} className="mb-1">
                        <NavLink
                            to={locked ? '#' : item.path}
                            onClick={(e) => handleItemClick(item, locked, e)}
                            className={`group flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                                locked 
                                    ? 'cursor-not-allowed opacity-50 hover:bg-transparent text-slate-600' // Estilo Bloqueado
                                    : isActive
                                        ? type === 'admin' ? 'text-indigo-400' : 'text-primary'
                                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200 cursor-pointer'
                            } ${isCollapsed ? 'justify-center' : ''}`}
                            title={locked ? 'Acesso Bloqueado' : isCollapsed ? item.label : ''}
                        >
                            <div className="flex items-center">
                                <item.icon className={`w-5 h-5 transition-colors ${
                                    locked 
                                        ? 'text-slate-600' 
                                        : isActive 
                                            ? (type === 'admin' ? 'text-indigo-400' : 'text-primary') 
                                            : 'text-slate-500 group-hover:text-slate-300'
                                } ${!isCollapsed ? 'mr-3' : ''}`} />
                                {!isCollapsed && <span>{item.label}</span>}
                            </div>
                            
                            {!isCollapsed && (
                                locked ? (
                                    <Lock className="w-4 h-4 text-slate-600" />
                                ) : hasSubmenu ? (
                                    <ChevronDown 
                                        className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'transform rotate-180' : ''}`} 
                                    />
                                ) : null
                            )}
                        </NavLink>

                        {/* Submenu Area (Só renderiza se não estiver bloqueado) */}
                        {!isCollapsed && hasSubmenu && !locked && (
                            <div className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-96 opacity-100 mt-1' : 'max-h-0 opacity-0'}`}>
                                <div className="ml-4 pl-4 border-l border-slate-700 space-y-1">
                                    {item.submenu?.map((subItem) => {
                                        const searchParams = new URLSearchParams(location.search);
                                        const currentTab = searchParams.get('tab');
                                        const isSubActive = isActive && (currentTab === subItem.param || (!currentTab && item.submenu![0].param === subItem.param));

                                        return (
                                            <NavLink
                                                key={subItem.param}
                                                to={`${item.path}?tab=${subItem.param}`}
                                                className={`flex items-center px-3 py-2 text-sm rounded-md transition-colors ${
                                                    isSubActive
                                                        ? 'text-white bg-slate-800'
                                                        : 'text-slate-500 hover:text-slate-300 hover:text-slate-300 hover:bg-slate-800/50'
                                                }`}
                                            >
                                                {subItem.label}
                                            </NavLink>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}
            </nav>

            {/* Acesso Admin (Apenas Superadmin em visão Tenant) */}
            {type === 'tenant' && userData?.role === 'superadmin' && (
                <div className="mt-4 pt-4 border-t border-slate-800/50">
                    {!isCollapsed && <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider mb-2 px-2">Admin</p>}
                    <button
                        onClick={() => navigate('/admin/login')}
                        className={`w-full group flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer text-indigo-400 hover:bg-slate-800 hover:text-indigo-300 ${isCollapsed ? 'justify-center' : ''}`}
                        title={isCollapsed ? "Admin Console" : ""}
                    >
                        <Shield className={`w-5 h-5 flex-shrink-0 ${!isCollapsed ? 'mr-3' : ''}`} />
                        {!isCollapsed && <span>Admin Console</span>}
                    </button>
                </div>
            )}
        </div>
      </div>

      <button 
        onClick={toggleSidebar}
        className={`flex items-center px-3 py-2.5 mx-3 mb-2 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors ${isCollapsed ? 'justify-center' : ''}`}
        title={isCollapsed ? "Expandir Menu" : "Recolher Menu"}
      >
        {isCollapsed ? (
            <ChevronRight className="w-5 h-5" />
        ) : (
            <>
                <ChevronLeft className="w-5 h-5 mr-3" />
                <span>Recolher Menu</span>
            </>
        )}
      </button>

      {/* User Profile Footer */}
      <div className={`p-4 m-4 bg-slate-800/50 rounded-xl border border-slate-700/50 transition-all duration-300 ${isCollapsed ? 'p-2 m-2 flex flex-col items-center' : ''}`}>
        <div className={`flex items-center ${isCollapsed ? 'justify-center mb-2' : 'gap-3 mb-3'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold shadow-lg text-xs ${type === 'admin' ? 'bg-indigo-600' : 'bg-gradient-to-tr from-indigo-500 to-purple-500'}`}>
            {userData?.avatar || (type === 'admin' ? 'SA' : 'U')}
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden">
                <p className="text-sm font-semibold text-white truncate">
                    {type === 'admin' ? 'Super Admin' : (userData?.tenantName || 'Minha Ótica')}
                </p>
                <p className="text-[10px] text-slate-400 truncate">
                    {type === 'admin' ? 'SaaS Owner' : (userData?.name || 'Usuário')}
                </p>
            </div>
          )}
        </div>
        <button 
            onClick={handleLogout}
            className={`flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors border border-slate-700 ${
                isCollapsed ? 'w-8 h-8 p-0' : 'w-full py-2 text-xs font-medium'
            }`}
            title="Sair"
        >
          <LogOut className={`w-3 h-3 ${!isCollapsed ? 'mr-2' : ''}`} />
          {!isCollapsed && "Sair"}
        </button>
      </div>
    </aside>
  );
};
