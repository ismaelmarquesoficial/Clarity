import React, { useState } from 'react';
import { Card } from '../../ui/Card';
import { Lead } from '../../../types';
import { MOCK_LEADS } from '../../../constants';
import { MoreHorizontal, MessageCircle, Calendar, Phone, DollarSign } from 'lucide-react';

type FunnelType = 'captacao' | 'venda' | 'pos-venda' | 'reativacao';

const FUNNELS = {
  captacao: {
    label: 'Funil de Captação',
    columns: [
      { id: 'NOVO', label: 'Novo Lead', color: 'border-blue-400' },
      { id: 'CONTATO', label: 'Em Contato', color: 'border-yellow-400' },
      { id: 'AGENDADO', label: 'Agendado', color: 'border-purple-400' },
      { id: 'NO_SHOW', label: 'No-Show', color: 'border-red-400' },
    ]
  },
  venda: {
    label: 'Funil de Vendas',
    columns: [
      { id: 'ORCAMENTO', label: 'Orçamento', color: 'border-blue-400' },
      { id: 'NEGOCIACAO', label: 'Em Negociação', color: 'border-yellow-400' },
      { id: 'VENDA', label: 'Venda Realizada', color: 'border-emerald-400' },
    ]
  },
  'pos-venda': {
    label: 'Pós-Venda',
    columns: [
      { id: 'AGUARDANDO_ENTREGA', label: 'Aguardando', color: 'border-blue-400' },
      { id: 'ENTREGUE', label: 'Entregue', color: 'border-emerald-400' },
      { id: 'NPS', label: 'Pesquisa NPS', color: 'border-purple-400' },
    ]
  },
  reativacao: {
    label: 'Reativação',
    columns: [
      { id: 'CONGELADO', label: 'Congelado', color: 'border-gray-400' },
      { id: 'TENTATIVA_1', label: 'Tentativa 1', color: 'border-yellow-400' },
      { id: 'TENTATIVA_2', label: 'Tentativa 2', color: 'border-orange-400' },
      { id: 'RECUPERADO', label: 'Recuperado', color: 'border-emerald-400' },
    ]
  }
};

export const CRMKanban = () => {
  const [activeFunnel, setActiveFunnel] = useState<FunnelType>('captacao');
  const [leads] = useState<Lead[]>(MOCK_LEADS);

  const currentColumns = FUNNELS[activeFunnel].columns;
  const filteredLeads = leads.filter(l => l.funnelId === activeFunnel);

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6 flex items-center justify-between">
         <div className="flex gap-2">
            {(Object.keys(FUNNELS) as FunnelType[]).map((key) => (
                <button
                    key={key}
                    onClick={() => setActiveFunnel(key)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        activeFunnel === key 
                        ? 'bg-primary text-white shadow-sm' 
                        : 'bg-white text-secondary hover:bg-gray-50'
                    }`}
                >
                    {FUNNELS[key].label}
                </button>
            ))}
         </div>
         <button className="text-sm text-primary font-medium hover:underline">
            + Novo Funil
         </button>
      </div>

      <div className="flex overflow-x-auto pb-4 gap-6 scrollbar-hide h-full">
        {currentColumns.map((col) => {
          const colLeads = filteredLeads.filter(l => l.status === col.id);
          const totalValue = colLeads.reduce((acc, curr) => acc + curr.value, 0);

          return (
            <div key={col.id} className="min-w-[300px] w-[300px] flex flex-col">
              <div className={`flex items-center justify-between mb-4 pb-2 border-b-2 ${col.color}`}>
                <div className="flex flex-col">
                    <h3 className="font-semibold text-dark text-sm">{col.label}</h3>
                    <span className="text-xs text-secondary font-medium">
                        R$ {totalValue.toLocaleString('pt-BR')}
                    </span>
                </div>
                <span className="bg-gray-200 text-gray-600 text-xs px-2 py-1 rounded-full">
                  {colLeads.length}
                </span>
              </div>
              
              <div className="flex-1 space-y-3 overflow-y-auto pr-2">
                {colLeads.map((lead) => (
                  <div 
                    key={lead.id} 
                    className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer group"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium text-dark">{lead.name}</h4>
                      <button className="text-gray-400 hover:text-dark">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="flex items-center text-xs text-secondary mb-3">
                      <Phone className="w-3 h-3 mr-1" />
                      {lead.phone}
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
                       <div className="flex gap-2">
                         <button className="p-1.5 rounded-full bg-green-50 text-green-600 hover:bg-green-100" title="WhatsApp">
                            <MessageCircle className="w-4 h-4" />
                         </button>
                         <button className="p-1.5 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100" title="Agendar">
                            <Calendar className="w-4 h-4" />
                         </button>
                       </div>
                       {lead.value > 0 && (
                           <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-1 rounded">
                             R$ {lead.value}
                           </span>
                       )}
                    </div>
                    
                    <div className="mt-2 text-[10px] text-gray-400 text-right">
                        Atualizado {lead.lastContact}
                    </div>
                  </div>
                ))}
                
                <button className="w-full py-3 text-sm text-gray-400 border border-dashed border-gray-300 rounded-lg hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2">
                  <PlusIcon /> Adicionar
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const PlusIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
);