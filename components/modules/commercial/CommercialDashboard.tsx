import React from 'react';
import { Card } from '../../ui/Card';
import { Users, Target, CalendarCheck, TrendingUp } from 'lucide-react';

const StatCard = ({ title, value, subtext, icon: Icon, color }: any) => (
  <Card className="flex flex-col justify-between h-32">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-secondary text-sm font-medium">{title}</p>
        <h3 className="text-2xl font-bold text-dark mt-1">{value}</h3>
      </div>
      <div className={`p-2 rounded-lg ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
    </div>
    <div className="flex items-center gap-2 text-xs">
      <span className="text-gray-500">{subtext}</span>
    </div>
  </Card>
);

export const CommercialDashboard = () => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Novos Leads" 
          value="128" 
          subtext="+15% essa semana" 
          icon={Users} 
          color="bg-blue-500" 
        />
        <StatCard 
          title="Taxa de Conversão" 
          value="32%" 
          subtext="Meta: 40%" 
          icon={TrendingUp} 
          color="bg-emerald-500" 
        />
        <StatCard 
          title="Agendamentos" 
          value="45" 
          subtext="12 para hoje" 
          icon={CalendarCheck} 
          color="bg-purple-500" 
        />
        <StatCard 
          title="Ticket Médio" 
          value="R$ 1.250" 
          subtext="+R$ 150 vs mês anterior" 
          icon={Target} 
          color="bg-amber-500" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Metas da Equipe">
          <div className="space-y-4 mt-2">
            {[
                { name: 'Maria Silva', sales: 45000, target: 50000 },
                { name: 'João Souza', sales: 32000, target: 40000 },
                { name: 'Ana Pereira', sales: 60000, target: 55000 },
            ].map((seller) => (
                <div key={seller.name}>
                    <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-dark">{seller.name}</span>
                        <span className="text-secondary">R$ {seller.sales.toLocaleString()} / {seller.target.toLocaleString()}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div 
                            className={`h-full rounded-full ${seller.sales >= seller.target ? 'bg-emerald-500' : 'bg-primary'}`} 
                            style={{ width: `${Math.min((seller.sales / seller.target) * 100, 100)}%` }}
                        />
                    </div>
                </div>
            ))}
          </div>
        </Card>

        <Card title="Origem dos Leads">
            <div className="flex items-center justify-center h-full pb-4">
                <div className="space-y-3 w-full">
                    {[
                        { source: 'Instagram', count: 45, percent: 40 },
                        { source: 'Google Ads', count: 30, percent: 25 },
                        { source: 'Indicação', count: 20, percent: 20 },
                        { source: 'Passante', count: 15, percent: 15 },
                    ].map(item => (
                        <div key={item.source} className="flex items-center gap-3">
                            <span className="text-sm font-medium w-24 text-secondary">{item.source}</span>
                            <div className="flex-1 h-2 bg-gray-100 rounded-full">
                                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${item.percent}%` }}></div>
                            </div>
                            <span className="text-xs text-gray-500 w-8">{item.percent}%</span>
                        </div>
                    ))}
                </div>
            </div>
        </Card>
      </div>
    </div>
  );
};