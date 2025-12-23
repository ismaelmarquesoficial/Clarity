import React, { useState } from 'react';
import { Card } from '../../ui/Card';
import { Badge } from '../../ui/Badge';
import { Lead } from '../../../types';
import { MOCK_LEADS } from '../../../constants';
import { MoreHorizontal, MessageCircle, Calendar, Phone } from 'lucide-react';

const COLUMNS = [
  { id: 'NOVO', label: 'Novos Leads', color: 'border-blue-400' },
  { id: 'CONTATO', label: 'Em Contato', color: 'border-yellow-400' },
  { id: 'AGENDADO', label: 'Agendados', color: 'border-purple-400' },
  { id: 'VENDA', label: 'Vendas', color: 'border-emerald-400' },
];

export const KanbanBoard = () => {
  const [leads] = useState<Lead[]>(MOCK_LEADS);

  const getLeadsByStatus = (status: string) => leads.filter(l => l.status === status);

  return (
    <div className="flex overflow-x-auto h-[calc(100vh-180px)] pb-4 gap-6 scrollbar-hide">
      {COLUMNS.map((col) => (
        <div key={col.id} className="min-w-[320px] w-[320px] flex flex-col">
          <div className={`flex items-center justify-between mb-4 pb-2 border-b-2 ${col.color}`}>
            <h3 className="font-semibold text-dark">{col.label}</h3>
            <span className="bg-gray-200 text-gray-600 text-xs px-2 py-1 rounded-full">
              {getLeadsByStatus(col.id).length}
            </span>
          </div>
          
          <div className="flex-1 space-y-4 overflow-y-auto pr-2">
            {getLeadsByStatus(col.id).map((lead) => (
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
                     <button className="p-1.5 rounded-full bg-green-50 text-green-600 hover:bg-green-100">
                        <MessageCircle className="w-4 h-4" />
                     </button>
                     <button className="p-1.5 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100">
                        <Calendar className="w-4 h-4" />
                     </button>
                   </div>
                   <span className="text-sm font-semibold text-primary">R$ {lead.value}</span>
                </div>
                
                <div className="mt-2 text-[10px] text-gray-400 text-right">
                    Atualizado {lead.lastContact}
                </div>
              </div>
            ))}
            
            <button className="w-full py-2 text-sm text-gray-400 border border-dashed border-gray-300 rounded-lg hover:border-primary hover:text-primary transition-colors">
              + Adicionar
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};