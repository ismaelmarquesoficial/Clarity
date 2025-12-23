
import React, { useState, useEffect } from 'react';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Input } from '../../ui/Input';
import { Modal } from '../../ui/Modal';
import { Badge } from '../../ui/Badge';
import { useAuth } from '../../../context/AuthContext';
import { getTeamMembers, addTeamMember, updateTeamMember, deleteTeamMember } from '../../../lib/firebase/client';
import { UserProfile, UserRole, AppModule } from '../../../types';
import { 
    Users, Plus, Mail, Shield, Check, X, Loader2, 
    DollarSign, ShoppingCart, Package, Settings, User, AlertTriangle, Lock, Trash2, Edit2
} from 'lucide-react';

const MODULES: { id: AppModule; label: string; icon: any }[] = [
    { id: 'commercial', label: 'Comercial (CRM, Agenda)', icon: ShoppingCart },
    { id: 'financial', label: 'Financeiro (Fluxo, DRE)', icon: DollarSign },
    { id: 'management', label: 'Gestão (Estoque, Equipe)', icon: Package },
    { id: 'settings', label: 'Configurações', icon: Settings },
];

const ROLES: { id: UserRole; label: string }[] = [
    { id: 'manager', label: 'Gerente Geral' },
    { id: 'seller', label: 'Vendedor' },
    { id: 'financial', label: 'Financeiro' },
    { id: 'doctor', label: 'Médico / Optometrista' },
];

export const TeamManagement = () => {
    const { userData } = useAuth();
    const [members, setMembers] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    
    // Estado para edição
    const [editingId, setEditingId] = useState<string | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'seller' as UserRole,
        permissions: ['commercial'] as AppModule[]
    });

    useEffect(() => {
        loadTeam();
    }, [userData]);

    const loadTeam = async () => {
        if (userData?.tenantId) {
            setError('');
            try {
                const team = await getTeamMembers(userData.tenantId);
                setMembers(team);
            } catch (err: any) {
                console.error("Erro ao carregar equipe:", err);
                if (err.code === 'permission-denied') {
                    setError('permissao');
                } else {
                    setError('Erro ao buscar dados. Verifique sua conexão.');
                }
            } finally {
                setLoading(false);
            }
        }
    };

    const togglePermission = (moduleId: AppModule) => {
        setFormData(prev => {
            const hasPermission = prev.permissions.includes(moduleId);
            if (hasPermission) {
                return { ...prev, permissions: prev.permissions.filter(p => p !== moduleId) };
            } else {
                return { ...prev, permissions: [...prev.permissions, moduleId] };
            }
        });
    };

    const openNewUserModal = () => {
        setEditingId(null);
        setFormData({ name: '', email: '', password: '', role: 'seller', permissions: ['commercial'] });
        setIsModalOpen(true);
    };

    const openEditUserModal = (user: UserProfile) => {
        setEditingId(user.uid);
        setFormData({
            name: user.name,
            email: user.email,
            password: '', // Senha não é editável diretamente aqui por segurança
            role: user.role,
            permissions: user.permissions || []
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        if (!userData?.tenantId) return;

        try {
            if (editingId) {
                // Edição
                await updateTeamMember(editingId, {
                    name: formData.name,
                    role: formData.role,
                    permissions: formData.permissions
                });
            } else {
                // Criação
                await addTeamMember(userData.tenantId, formData);
            }
            
            await loadTeam();
            setIsModalOpen(false);
        } catch (error: any) {
            alert(error.message || "Erro ao salvar usuário.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (uid: string, e: React.MouseEvent) => {
        // Impede que o clique propague e previne comportamento padrão
        e.preventDefault();
        e.stopPropagation();

        if (!uid) {
            alert("Erro: ID do usuário inválido.");
            return;
        }

        if (window.confirm("Tem certeza que deseja remover este usuário? Ele perderá o acesso ao sistema.")) {
            setDeletingId(uid);
            
            // Backup da lista atual para rollback em caso de erro
            const previousMembers = [...members];
            
            // Atualização Otimista: Remove da tela imediatamente
            setMembers(prev => prev.filter(m => m.uid !== uid));

            try {
                await deleteTeamMember(uid);
                // Opcional: recarregar do servidor para garantir sincronia
                // await loadTeam(); 
            } catch (error: any) {
                console.error("Erro ao excluir:", error);
                // Rollback em caso de erro
                setMembers(previousMembers);
                alert("Erro ao excluir usuário: " + (error.message || "Tente novamente."));
            } finally {
                setDeletingId(null);
            }
        }
    };

    if (loading) return <div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

    if (error === 'permissao') {
        return (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <AlertTriangle className="w-10 h-10 text-red-500 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-red-800">Acesso Bloqueado pelo Banco de Dados</h3>
                <p className="text-sm text-red-700 mt-2 mb-4 max-w-lg mx-auto">
                    Você ainda não configurou as Regras de Segurança no Firebase Console.
                    Vá até a aba <strong>Firestore Database &gt; Regras</strong> e permita leitura/escrita para usuários autenticados.
                </p>
                <Button onClick={() => window.location.reload()}>Já configurei, recarregar</Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-lg font-semibold text-dark">Membros da Equipe</h2>
                    <p className="text-sm text-secondary">Gerencie quem tem acesso ao sistema e suas permissões.</p>
                </div>
                <Button onClick={openNewUserModal} className="gap-2">
                    <Plus className="w-4 h-4" /> Novo Usuário
                </Button>
            </div>

            <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 border-b border-gray-100 text-secondary">
                            <tr>
                                <th className="p-4 font-medium">Usuário</th>
                                <th className="p-4 font-medium">Função</th>
                                <th className="p-4 font-medium">Acesso aos Módulos</th>
                                <th className="p-4 font-medium">Status</th>
                                <th className="p-4 font-medium text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {members.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-gray-400">
                                        Nenhum membro encontrado além de você.
                                    </td>
                                </tr>
                            ) : (
                                members.map((member) => (
                                    <tr key={member.uid} className="hover:bg-gray-50/50">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold uppercase">
                                                    {member.avatar || member.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-dark">{member.name}</p>
                                                    <p className="text-xs text-gray-500">{member.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className="inline-block px-2 py-1 rounded border border-gray-200 text-xs font-medium text-gray-700 bg-gray-50 capitalize">
                                                {ROLES.find(r => r.id === member.role)?.label || member.role}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex gap-2 flex-wrap max-w-[200px]">
                                                {member.permissions?.map(perm => {
                                                    const mod = MODULES.find(m => m.id === perm);
                                                    const Icon = mod?.icon || Shield;
                                                    return (
                                                        <div key={perm} className="flex items-center gap-1 text-xs text-secondary bg-white border border-gray-200 px-2 py-1 rounded-full" title={mod?.label}>
                                                            <Icon className="w-3 h-3" />
                                                            <span className="hidden xl:inline">{mod?.label.split(' ')[0]}</span>
                                                        </div>
                                                    )
                                                })}
                                                {(!member.permissions || member.permissions.length === 0) && (
                                                    <span className="text-xs text-gray-400 italic">Sem acesso</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            {member.status === 'active' || member.role === 'tenant_admin' ? (
                                                <Badge variant="success">Ativo</Badge>
                                            ) : (
                                                <Badge variant="warning">Pendente</Badge>
                                            )}
                                        </td>
                                        <td className="p-4 text-right">
                                            {/* Não permite editar/excluir a si mesmo se for admin ou se for o dono da conta */}
                                            {member.uid !== userData?.uid && (
                                                <div className="flex justify-end gap-2">
                                                    <button 
                                                        type="button"
                                                        onClick={() => openEditUserModal(member)}
                                                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                                        title="Editar"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button 
                                                        type="button"
                                                        onClick={(e) => handleDelete(member.uid, e)}
                                                        disabled={deletingId === member.uid}
                                                        className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50 cursor-pointer"
                                                        title="Excluir"
                                                    >
                                                        {deletingId === member.uid ? (
                                                            <Loader2 className="w-4 h-4 animate-spin" />
                                                        ) : (
                                                            <Trash2 className="w-4 h-4" />
                                                        )}
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            <Modal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                title={editingId ? "Editar Usuário" : "Novo Usuário"}
                maxWidth="lg"
            >
                <form onSubmit={handleSubmit} className="space-y-6">
                    {!editingId && (
                        <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg text-sm text-blue-800 flex gap-2">
                            <Lock className="w-5 h-5 flex-shrink-0" />
                            <span>Defina os dados de acesso abaixo. O usuário poderá alterar a senha depois.</span>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input 
                            label="Nome Completo" 
                            icon={User} 
                            placeholder="Ex: Ana Souza" 
                            required
                            value={formData.name}
                            onChange={e => setFormData({...formData, name: e.target.value})}
                        />
                        <Input 
                            label="Email Corporativo" 
                            icon={Mail} 
                            type="email"
                            placeholder="ana@otica.com" 
                            required 
                            disabled={!!editingId} // Não permite editar email
                            className={!!editingId ? 'opacity-60 cursor-not-allowed' : ''}
                            value={formData.email}
                            onChange={e => setFormData({...formData, email: e.target.value})}
                        />
                    </div>

                    {!editingId && (
                        <Input 
                            label="Senha de Acesso" 
                            icon={Lock} 
                            type="password"
                            placeholder="Mínimo 6 caracteres" 
                            required 
                            minLength={6}
                            value={formData.password}
                            onChange={e => setFormData({...formData, password: e.target.value})}
                        />
                    )}

                    <div>
                        <label className="block text-sm font-medium text-secondary mb-2">Função na Empresa</label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {ROLES.map(role => (
                                <div 
                                    key={role.id}
                                    onClick={() => setFormData({...formData, role: role.id})}
                                    className={`cursor-pointer border rounded-lg p-3 text-center transition-all ${
                                        formData.role === role.id 
                                        ? 'border-primary bg-primary/5 ring-1 ring-primary' 
                                        : 'border-gray-200 hover:border-gray-300'
                                    }`}
                                >
                                    <span className={`text-sm font-medium ${formData.role === role.id ? 'text-primary' : 'text-gray-600'}`}>
                                        {role.label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="border-t border-gray-100 pt-4">
                        <label className="block text-sm font-medium text-secondary mb-3">Módulos Permitidos</label>
                        <div className="space-y-3">
                            {MODULES.map(module => {
                                const isChecked = formData.permissions.includes(module.id);
                                return (
                                    <div 
                                        key={module.id}
                                        onClick={() => togglePermission(module.id)}
                                        className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${
                                            isChecked ? 'border-primary/50 bg-primary/5' : 'border-gray-200 hover:bg-gray-50'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-full ${isChecked ? 'bg-primary text-white' : 'bg-gray-100 text-gray-400'}`}>
                                                <module.icon className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-dark">{module.label}</p>
                                                <p className="text-xs text-gray-500">
                                                    {module.id === 'commercial' && 'Acesso a leads, agenda e chat.'}
                                                    {module.id === 'financial' && 'Contas a pagar/receber e relatórios.'}
                                                    {module.id === 'management' && 'Controle de estoque e equipe.'}
                                                    {module.id === 'settings' && 'Dados da empresa.'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className={`w-5 h-5 rounded border flex items-center justify-center ${isChecked ? 'bg-primary border-primary' : 'border-gray-300'}`}>
                                            {isChecked && <Check className="w-3.5 h-3.5 text-white" />}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
                        <Button type="submit" disabled={submitting}>
                            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : (editingId ? 'Salvar Alterações' : 'Criar Usuário')}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};
