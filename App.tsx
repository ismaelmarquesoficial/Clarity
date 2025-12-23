import React, { useEffect, useState } from 'react';
import { HashRouter as Router, Routes, Route, useSearchParams } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppLayout } from './components/layout/AppLayout';
import { Header } from './components/layout/Header';
import { Card } from './components/ui/Card';
import { Input } from './components/ui/Input';
import { Button } from './components/ui/Button';
import { LoginPage } from './components/auth/LoginPage';
import { RegisterPage } from './components/auth/RegisterPage';
import { AdminLoginPage } from './components/auth/AdminLoginPage';
import { AuthGuard } from './components/auth/AuthGuard'; 
import { CommercialModule } from './components/modules/commercial/CommercialModule';
import { FinancialModule } from './components/modules/financial/FinancialModule';
import { ManagementModule } from './components/modules/management/ManagementModule';
import { TeamManagement } from './components/modules/management/TeamManagement';
import { SuperAdminDashboard } from './components/modules/superadmin/SuperAdminDashboard';
import { TenantsManagement } from './components/modules/superadmin/TenantsManagement';
import { ArrowUpRight, ShoppingCart, UserPlus, AlertTriangle, Clock, TrendingUp, ChevronRight, Loader2, Building, Mail, Phone, MapPin, FileText, Save, CheckCircle, Users, Shield, LucideIcon } from 'lucide-react';
import { formatCurrency } from './lib/utils/formatCurrency';
import { doc, getDoc, getFirestore, updateDoc } from 'firebase/firestore';
import { app } from './lib/firebase/client';

const db = getFirestore(app);

const KPIWidget = ({ label, value, trend, icon: Icon, color }: any) => (
    <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-soft hover:shadow-md transition-all">
        <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-lg ${color} bg-opacity-10 text-${color.split('-')[1]}-600`}>
                <Icon className={`w-6 h-6 text-${color.split('-')[1]}-600`} />
            </div>
            {trend && (
                <span className="flex items-center text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                    <ArrowUpRight className="w-3 h-3 mr-1" />
                    {trend}
                </span>
            )}
        </div>
        <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-1">{value}</h3>
            <p className="text-sm text-gray-500 font-medium">{label}</p>
        </div>
    </div>
);

const HomeDashboard = () => {
  const { userData } = useAuth();
  const [tenantData, setTenantData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
      const fetchTenantData = async () => {
          if (userData?.tenantId) {
              try {
                  const docRef = doc(db, 'tenants', userData.tenantId);
                  const docSnap = await getDoc(docRef);
                  if (docSnap.exists()) {
                      setTenantData(docSnap.data());
                  }
              } catch (error) {
                  console.error("Erro ao buscar dados da ótica:", error);
              } finally {
                  setLoading(false);
              }
          } else {
              setLoading(false);
          }
      };

      fetchTenantData();
  }, [userData]);

  if (loading) {
      return (
          <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
      );
  }
  
  const displayShopName = tenantData?.name || userData?.tenantName || 'Minha Ótica';
  const displayPlan = tenantData?.plan || 'BASIC';

  return (
  <div className="space-y-6">
    <div className="bg-gradient-to-r from-dark to-slate-800 rounded-2xl p-8 text-white relative overflow-hidden shadow-lg transition-all hover:shadow-xl">
        <div className="relative z-10">
            <div className="flex items-center gap-3 mb-2">
                <h2 className="text-2xl font-bold">Bom dia, {displayShopName}! 👋</h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/10 border border-white/20 tracking-wider">
                    PLANO {displayPlan}
                </span>
            </div>
            <p className="text-slate-300 max-w-xl">
                O painel da <strong>{displayShopName}</strong> está pronto. 
                Aqui está o resumo operacional de hoje.
            </p>
        </div>
        <div className="absolute right-0 top-0 h-full w-1/3 bg-white/5 skew-x-12 transform translate-x-10"></div>
        <div className="absolute right-20 bottom-0 h-40 w-40 bg-primary/20 rounded-full blur-3xl"></div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPIWidget label="Vendas Hoje" value={formatCurrency(0)} trend="0%" icon={ShoppingCart} color="bg-blue-500" />
        <KPIWidget label="Novos Clientes" value="0" trend="0" icon={UserPlus} color="bg-purple-500" />
        <KPIWidget label="Ticket Médio" value={formatCurrency(0)} trend="0%" icon={TrendingUp} color="bg-emerald-500" />
        <KPIWidget label="Atrasos" value="0" icon={AlertTriangle} color="bg-rose-500" />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Nova Venda', icon: ShoppingCart, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Cadastrar Cliente', icon: UserPlus, color: 'text-purple-600', bg: 'bg-purple-50' },
                    { label: 'Consultar Estoque', icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Ver Agenda', icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50' },
                ].map((action, i) => (
                    <button key={i} className="flex flex-col items-center justify-center p-6 bg-white border border-gray-100 rounded-xl hover:border-primary/50 hover:shadow-md transition-all group">
                        <div className={`p-3 rounded-full ${action.bg} mb-3 group-hover:scale-110 transition-transform`}>
                            <action.icon className={`w-6 h-6 ${action.color}`} />
                        </div>
                        <span className="text-sm font-medium text-gray-700">{action.label}</span>
                    </button>
                ))}
            </div>

            <Card title="Últimas Movimentações">
                <div className="text-center py-8 text-gray-400 text-sm">
                    <p>Nenhuma movimentação registrada hoje.</p>
                </div>
            </Card>
        </div>

        <div className="space-y-6">
            <Card title="Status do Sistema">
                 <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-100">
                    <div className="p-3 bg-white rounded-full shadow-sm">
                        <Building className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-gray-800">Cadastro Ativo</p>
                        <p className="text-xs text-gray-500">ID: {userData?.tenantId?.substring(0,8)}...</p>
                    </div>
                 </div>
            </Card>
            
            <Card title="Alertas">
                 <div className="text-center py-4 text-gray-400 text-xs">
                    <p>Você não possui alertas pendentes.</p>
                </div>
            </Card>
        </div>
    </div>
  </div>
)};

// Componente Interno do Formulário da Empresa
const CompanySettingsForm = () => {
    const { userData } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        cnpj: '',
        phone: '',
        address: '',
        email: ''
    });
    const [plan, setPlan] = useState('BASIC');

    useEffect(() => {
        const fetchTenant = async () => {
            if (userData?.tenantId) {
                 try {
                     const docRef = doc(db, 'tenants', userData.tenantId);
                     const docSnap = await getDoc(docRef);
                     if (docSnap.exists()) {
                         const data = docSnap.data();
                         setFormData({
                             name: data.name || '',
                             cnpj: data.cnpj || '',
                             phone: data.phone || '',
                             address: data.address || '',
                             email: data.email || userData.email || ''
                         });
                         setPlan(data.plan || 'BASIC');
                     }
                 } catch (err) {
                     console.error("Erro ao buscar dados", err);
                 } finally {
                     setLoading(false);
                 }
            }
        };
        fetchTenant();
    }, [userData]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setSuccess(false);

        if (!userData?.tenantId) return;

        try {
            const docRef = doc(db, 'tenants', userData.tenantId);
            await updateDoc(docRef, {
                name: formData.name,
                cnpj: formData.cnpj,
                phone: formData.phone,
                address: formData.address
            });
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (error) {
            console.error("Erro ao salvar:", error);
            alert("Erro ao salvar as configurações.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
             <div className="flex items-center justify-center h-40">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
             </div>
        );
    }

    return (
        <Card title="Dados da Empresa">
            <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
                {success && (
                    <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 p-4 rounded-lg flex items-center gap-3 text-sm font-medium animate-fade-in shadow-sm">
                        <CheckCircle className="w-5 h-5" />
                        Informações da empresa atualizadas com sucesso!
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input 
                        label="Razão Social / Nome Fantasia" 
                        icon={Building}
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        placeholder="Nome da sua ótica"
                        required
                    />
                    <Input 
                        label="CNPJ" 
                        icon={FileText}
                        value={formData.cnpj}
                        onChange={e => setFormData({...formData, cnpj: e.target.value})}
                        placeholder="00.000.000/0000-00"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input 
                        label="Email do Responsável" 
                        icon={Mail}
                        value={formData.email}
                        disabled
                        className="opacity-70 cursor-not-allowed bg-gray-100 text-gray-500"
                    />
                    <Input 
                        label="Telefone / WhatsApp" 
                        icon={Phone}
                        value={formData.phone}
                        onChange={e => setFormData({...formData, phone: e.target.value})}
                        placeholder="(00) 00000-0000"
                    />
                </div>

                <Input 
                    label="Endereço Completo" 
                    icon={MapPin}
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                    placeholder="Rua, Número, Bairro, Cidade - UF"
                />

                <div className="flex items-center justify-between pt-6 border-t border-gray-100 mt-2">
                    <div className="flex items-center gap-3">
                        <span className="text-sm text-gray-500 font-medium">Plano Atual:</span>
                        <span className="text-xs font-bold text-primary bg-primary/10 px-3 py-1 rounded-full uppercase tracking-wide border border-primary/20">
                            {plan}
                        </span>
                    </div>
                    
                    <Button type="submit" disabled={saving} className="min-w-[160px] shadow-lg shadow-primary/20">
                        {saving ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                Salvando...
                            </>
                        ) : (
                            <>
                                <Save className="w-4 h-4 mr-2" />
                                Salvar Alterações
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </Card>
    );
};

// Componente Principal de Configurações
const SettingsPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const activeTab = searchParams.get('tab') || 'empresa';

    const tabs: { id: string; label: string; icon: LucideIcon }[] = [
        { id: 'empresa', label: 'Dados da Empresa', icon: Building },
        { id: 'usuarios', label: 'Gestão de Acessos', icon: Users },
    ];

    return (
        <div className="space-y-6">
            <div className="flex border-b border-gray-200 mb-6">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setSearchParams({ tab: tab.id })}
                            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
                                activeTab === tab.id
                                ? 'border-primary text-primary'
                                : 'border-transparent text-secondary hover:text-dark hover:border-gray-300'
                            }`}
                        >
                            <Icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    )
                })}
            </div>

            <div className="animate-fade-in">
                {activeTab === 'empresa' && <CompanySettingsForm />}
                {activeTab === 'usuarios' && <TeamManagement />}
            </div>
        </div>
    );
};

const App = () => {
  return (
    <AuthProvider>
        <Router>
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            
            <Route path="/" element={
                <AuthGuard>
                    <AppLayout>
                         <Header title="Visão Geral" />
                         <div className="p-8"><HomeDashboard /></div>
                    </AppLayout>
                </AuthGuard>
            } />

            <Route path="/admin/dashboard" element={
                <AuthGuard requiredRole="superadmin">
                    <AppLayout type="admin">
                        <Header title="SaaS Control Center" />
                        <div className="p-8"><SuperAdminDashboard /></div>
                    </AppLayout>
                </AuthGuard>
            } />

            <Route path="/admin/tenants" element={
                <AuthGuard requiredRole="superadmin">
                    <AppLayout type="admin">
                        <Header title="Gestão de Óticas" />
                        <div className="p-8"><TenantsManagement /></div>
                    </AppLayout>
                </AuthGuard>
            } />
            
            <Route path="/comercial" element={
                <AuthGuard>
                    <AppLayout>
                        <CommercialModule />
                    </AppLayout>
                </AuthGuard>
            } />
            
            <Route path="/financeiro" element={
                <AuthGuard requiredRole="tenant_admin">
                    <AppLayout>
                        <FinancialModule />
                    </AppLayout>
                </AuthGuard>
            } />
            
            <Route path="/gestao" element={
                <AuthGuard>
                    <AppLayout>
                        <ManagementModule />
                    </AppLayout>
                </AuthGuard>
            } />
            
            <Route path="/configuracoes" element={
                <AuthGuard requiredRole="tenant_admin">
                    <AppLayout>
                        <Header title="Configurações do Sistema" />
                        <div className="p-8"><SettingsPage /></div>
                    </AppLayout>
                </AuthGuard>
            } />

        </Routes>
        </Router>
    </AuthProvider>
  );
};

export default App;