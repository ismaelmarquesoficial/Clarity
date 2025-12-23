import React, { useState } from 'react';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Search, Plus, Shield, MoreHorizontal, CheckCircle, XCircle } from 'lucide-react';
import { formatCurrency } from '../../../lib/utils/formatCurrency';
import { NewTenantModal } from './NewTenantModal';

// Mock inicial de dados
const INITIAL_TENANTS = [
  { id: '1', name: 'Ótica Visão Total', cnpj: '12.345.678/0001-90', owner: 'Carlos Silva', email: 'carlos@visaototal.com.br', plan: 'PRO', status: 'active', createdAt: '2023-01-15', mrr: 299 },
  { id: '2', name: 'Ótica Imperial', cnpj: '98.765.432/0001-10', owner: 'Ana Souza', email: 'ana@imperial.com', plan: 'ENTERPRISE', status: 'active', createdAt: '2023-03-22', mrr: 499 },
  { id: '3', name: 'Lentes & Cia', cnpj: '45.123.789/0001-55', owner: 'Roberto Dias', email: 'roberto@lentescia.com', plan: 'BASIC', status: 'trial', createdAt: '2023-10-05', mrr: 0 },
  { id: '4', name: 'Ótica Popular', cnpj: '11.222.333/0001-44', owner: 'Fernanda Lima', email: 'adm@opopular.com', plan: 'PRO', status: 'inactive', createdAt: '2022-11-10', mrr: 299 },
];

export const TenantsManagement = () => {
  const [tenants, setTenants] = useState(INITIAL_TENANTS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleRegister = (formData: any) => {
      // Simulação de criação de Tenant
      const newTenant = {
          id: Math.random().toString(36).substr(2, 9),
          name: formData.name,
          cnpj: formData.cnpj,
          owner: formData.ownerName,
          email: formData.ownerEmail,
          plan: formData.plan,
          status: 'active',
          createdAt: new Date().toISOString().split('T')[0],
          mrr: formData.plan === 'BASIC' ? 199 : formData.plan === 'PRO' ? 299 : 499
      };

      // @ts-ignore
      setTenants([newTenant, ...tenants]);
  };

  const filteredTenants = tenants.filter(t => 
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      t.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
                type="text" 
                placeholder="Buscar ótica por nome ou email..." 
                className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="w-full md:w-auto gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200">
            <Plus className="w-4 h-4" />
            Cadastrar Nova Ótica
        </Button>
      </div>

      {/* Tenants Table */}
      <Card className="border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-50/50 text-gray-500 border-b border-gray-200">
                    <tr>
                        <th className="py-4 px-6 font-medium">Ótica / Empresa</th>
                        <th className="py-4 px-6 font-medium">Responsável</th>
                        <th className="py-4 px-6 font-medium">Plano</th>
                        <th className="py-4 px-6 font-medium">Status</th>
                        <th className="py-4 px-6 font-medium text-right">Receita (MRR)</th>
                        <th className="py-4 px-6 font-medium text-center">Ações</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {filteredTenants.map((tenant) => (
                        <tr key={tenant.id} className="hover:bg-gray-50/80 transition-colors group">
                            <td className="py-4 px-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg">
                                        {tenant.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">{tenant.name}</p>
                                        <p className="text-xs text-gray-500">{tenant.cnpj}</p>
                                    </div>
                                </div>
                            </td>
                            <td className="py-4 px-6">
                                <p className="text-gray-900 font-medium">{tenant.owner}</p>
                                <p className="text-xs text-gray-500">{tenant.email}</p>
                            </td>
                            <td className="py-4 px-6">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                    tenant.plan === 'ENTERPRISE' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                                    tenant.plan === 'PRO' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                    'bg-gray-50 text-gray-700 border-gray-200'
                                }`}>
                                    {tenant.plan}
                                </span>
                            </td>
                            <td className="py-4 px-6">
                                <div className="flex items-center gap-1.5">
                                    {tenant.status === 'active' && <CheckCircle className="w-4 h-4 text-emerald-500" />}
                                    {tenant.status === 'inactive' && <XCircle className="w-4 h-4 text-rose-500" />}
                                    {tenant.status === 'trial' && <Shield className="w-4 h-4 text-amber-500" />}
                                    <span className={`text-sm capitalize ${
                                        tenant.status === 'active' ? 'text-emerald-700' : 
                                        tenant.status === 'inactive' ? 'text-rose-700' : 'text-amber-700'
                                    }`}>
                                        {tenant.status}
                                    </span>
                                </div>
                            </td>
                            <td className="py-4 px-6 text-right font-medium text-gray-900">
                                {formatCurrency(tenant.mrr)}
                            </td>
                            <td className="py-4 px-6 text-center">
                                <button className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                                    <MoreHorizontal className="w-5 h-5" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </Card>

      {/* Registration Modal Component */}
      <NewTenantModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onRegister={handleRegister} 
      />
    </div>
  );
};