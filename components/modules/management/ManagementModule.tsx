
import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Header } from '../../layout/Header';
import { Card } from '../../ui/Card';
import { Badge } from '../../ui/Badge';
import { Package, AlertTriangle, FileText } from 'lucide-react';
import { TeamManagement } from './TeamManagement';

const InventoryView = () => (
    <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-white border-l-4 border-l-emerald-500">
                <div className="flex items-center gap-4">
                    <div className="p-3 rounded-full bg-emerald-50 text-emerald-600">
                        <Package className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm text-secondary">Total em Estoque</p>
                        <h3 className="text-2xl font-bold text-dark">1.240</h3>
                        <p className="text-xs text-gray-400">Produtos cadastrados</p>
                    </div>
                </div>
            </Card>
            <Card className="bg-white border-l-4 border-l-red-500">
                <div className="flex items-center gap-4">
                    <div className="p-3 rounded-full bg-red-50 text-red-600">
                        <AlertTriangle className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm text-secondary">Estoque Baixo</p>
                        <h3 className="text-2xl font-bold text-dark">12</h3>
                        <p className="text-xs text-gray-400">Precisam reposição</p>
                    </div>
                </div>
            </Card>
        </div>

        <Card title="Sugestão de Compras (Curva ABC)">
            <table className="w-full text-left mt-4 text-sm">
                <thead className="bg-gray-50 text-secondary">
                    <tr>
                        <th className="p-3 font-medium">Produto</th>
                        <th className="p-3 font-medium">Categoria</th>
                        <th className="p-3 font-medium">Estoque Atual</th>
                        <th className="p-3 font-medium">Sugestão</th>
                        <th className="p-3 font-medium">Curva</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    <tr>
                        <td className="p-3 font-medium text-dark">Lente Hoya BlueControl</td>
                        <td className="p-3 text-secondary">Lentes</td>
                        <td className="p-3 text-red-600 font-bold">2 un</td>
                        <td className="p-3 text-dark">+ 10 un</td>
                        <td className="p-3"><Badge variant="success">A</Badge></td>
                    </tr>
                     <tr>
                        <td className="p-3 font-medium text-dark">Armação RayBan Aviator</td>
                        <td className="p-3 text-secondary">Armações</td>
                        <td className="p-3 text-yellow-600 font-bold">5 un</td>
                        <td className="p-3 text-dark">+ 5 un</td>
                        <td className="p-3"><Badge variant="info">B</Badge></td>
                    </tr>
                </tbody>
            </table>
        </Card>
    </div>
);

const ProcessesView = () => (
    <Card title="Base de Conhecimento (POPs)">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {['Procedimento de Venda', 'Limpeza da Loja', 'Abertura de Caixa', 'Garantia e Trocas'].map(doc => (
                <div key={doc} className="p-4 border border-gray-100 rounded-lg hover:border-primary cursor-pointer transition-colors flex items-center gap-3">
                    <FileText className="text-primary w-5 h-5" />
                    <span className="text-dark font-medium text-sm">{doc}</span>
                </div>
            ))}
        </div>
    </Card>
);

export const ManagementModule = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'estoque';

  const tabs = [
    { id: 'estoque', label: 'Controle de Estoque' },
    { id: 'equipe', label: 'Gestão de Equipe' },
    { id: 'processos', label: 'Processos & POPs' },
  ];

  return (
    <>
      <Header title="Gestão Operacional" />
      <div className="p-8">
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

        <div>
            {activeTab === 'estoque' && <InventoryView />}
            {activeTab === 'equipe' && <TeamManagement />}
            {activeTab === 'processos' && <ProcessesView />}
        </div>
      </div>
    </>
  );
};
