import React from 'react';
import { Card } from '../../ui/Card';
import { Users, TrendingUp, DollarSign, Activity } from 'lucide-react';
import { formatCurrency } from '../../../lib/utils/formatCurrency';

export const SuperAdminDashboard = () => {
  const tenants = [
    { id: '1', name: 'Ótica Visão Total', plan: 'PRO', status: 'active', users: 5, mrr: 299 },
    { id: '2', name: 'Ótica Imperial', plan: 'ENTERPRISE', status: 'active', users: 12, mrr: 499 },
    { id: '3', name: 'Lentes & Cia', plan: 'BASIC', status: 'trial', users: 2, mrr: 0 },
    { id: '4', name: 'Ótica Popular', plan: 'PRO', status: 'inactive', users: 3, mrr: 299 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6 flex items-center gap-4">
          <div className="p-3 bg-indigo-100 text-indigo-600 rounded-lg">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Tenants</p>
            <h3 className="text-2xl font-bold text-gray-900">142</h3>
          </div>
        </Card>
        <Card className="p-6 flex items-center gap-4">
          <div className="p-3 bg-emerald-100 text-emerald-600 rounded-lg">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500">MRR</p>
            <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(42500)}</h3>
          </div>
        </Card>
         <Card className="p-6 flex items-center gap-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Crescimento (Mês)</p>
            <h3 className="text-2xl font-bold text-gray-900">+12%</h3>
          </div>
        </Card>
        <Card className="p-6 flex items-center gap-4">
          <div className="p-3 bg-amber-100 text-amber-600 rounded-lg">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Churn Rate</p>
            <h3 className="text-2xl font-bold text-gray-900">1.2%</h3>
          </div>
        </Card>
      </div>

      <Card title="Tenants Recentes">
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="p-3 font-medium">Nome</th>
                <th className="p-3 font-medium">Plano</th>
                <th className="p-3 font-medium">Usuários</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium text-right">MRR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {tenants.map(t => (
                <tr key={t.id} className="hover:bg-gray-50">
                  <td className="p-3 font-medium text-gray-900">{t.name}</td>
                  <td className="p-3">
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">{t.plan}</span>
                  </td>
                  <td className="p-3 text-gray-500">{t.users}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${t.status === 'active' ? 'bg-emerald-100 text-emerald-700' : t.status === 'inactive' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                      {t.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-3 text-right font-medium text-gray-900">{formatCurrency(t.mrr)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};