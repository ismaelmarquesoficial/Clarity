import React, { useState } from 'react';
import { Modal } from '../../ui/Modal';
import { Input } from '../../ui/Input';
import { Button } from '../../ui/Button';
import { Building, Mail, User, Shield, FileText } from 'lucide-react';

interface NewTenantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegister: (data: any) => void;
}

export const NewTenantModal: React.FC<NewTenantModalProps> = ({ isOpen, onClose, onRegister }) => {
  const [formData, setFormData] = useState({
      name: '',
      cnpj: '',
      ownerName: '',
      ownerEmail: '',
      plan: 'BASIC',
  });

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      onRegister(formData);
      // Reset form
      setFormData({ name: '', cnpj: '', ownerName: '', ownerEmail: '', plan: 'BASIC' });
      onClose();
  };

  return (
      <Modal 
        isOpen={isOpen} 
        onClose={onClose} 
        title="Cadastrar Nova Ótica"
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Feedback Message */}
            <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100 mb-6">
                <p className="text-sm text-blue-800 flex gap-2">
                    <Shield className="w-5 h-5 flex-shrink-0" />
                    <span>Ao registrar, um email de convite será enviado automaticamente para o administrador definir a senha de acesso.</span>
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Company Details */}
                <div className="space-y-4">
                    <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider border-b border-gray-100 pb-2">Dados da Empresa</h4>
                    <Input 
                        label="Nome da Ótica" 
                        placeholder="Ex: Ótica Visão Real" 
                        icon={Building} 
                        required 
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                    <Input 
                        label="CNPJ" 
                        placeholder="00.000.000/0001-00"
                        icon={FileText}
                        value={formData.cnpj}
                        onChange={e => setFormData({...formData, cnpj: e.target.value})}
                        required
                    />
                    <div>
                        <label className="block text-sm font-medium text-secondary mb-1.5">Plano Contratado</label>
                        <select 
                            className="w-full bg-[#F0F4F8] text-gray-900 text-sm rounded-lg border-none focus:ring-2 focus:ring-indigo-500/20 transition-all px-4 py-2.5 appearance-none"
                            value={formData.plan}
                            onChange={e => setFormData({...formData, plan: e.target.value})}
                        >
                            <option value="BASIC">Basic (R$ 199/mês)</option>
                            <option value="PRO">Pro (R$ 299/mês)</option>
                            <option value="ENTERPRISE">Enterprise (Consultar)</option>
                        </select>
                    </div>
                </div>

                {/* Admin Details */}
                <div className="space-y-4">
                    <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider border-b border-gray-100 pb-2">Administrador</h4>
                    <Input 
                        label="Nome do Responsável" 
                        placeholder="Ex: João da Silva" 
                        icon={User} 
                        required 
                        value={formData.ownerName}
                        onChange={e => setFormData({...formData, ownerName: e.target.value})}
                    />
                    <Input 
                        label="Email Corporativo" 
                        type="email"
                        placeholder="admin@otica.com" 
                        icon={Mail} 
                        required 
                        value={formData.ownerEmail}
                        onChange={e => setFormData({...formData, ownerEmail: e.target.value})}
                    />
                </div>
            </div>

            {/* Footer Actions */}
            <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
                <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
                <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white">
                    Registrar Ótica
                </Button>
            </div>
        </form>
      </Modal>
  );
};