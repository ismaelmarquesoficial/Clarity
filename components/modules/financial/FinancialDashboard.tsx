
import React, { useState, useEffect, useMemo } from 'react';
import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, BarChart } from 'recharts';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Badge } from '../../ui/Badge';
import { 
    ArrowUpRight, ArrowDownRight, Plus, Wallet, TrendingUp, Receipt, 
    LayoutDashboard, Loader2, Activity, 
    AlertCircle, Clock, Calendar, CheckCircle2, ChevronRight,
    Landmark, CreditCard, ShieldAlert, ArrowRightLeft,
    PlusCircle, MinusCircle, DollarSign,
    Clock9, AlertTriangle, ArrowUpCircle, ArrowDownCircle,
    TrendingDown, BarChart3
} from 'lucide-react';
import { EXPENSE_CATEGORIES } from '../../../constants';
import { Transaction } from '../../../types';
import { formatCurrency } from '../../../lib/utils/formatCurrency';
import { ExpenseForm } from './ExpenseForm';
import { IncomeForm } from './IncomeForm';
import { useAuth } from '../../../context/AuthContext';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../../lib/firebase/client';

const COLORS = ['#00A99D', '#3B82F6', '#F59E0B', '#F43F5E', '#8B5CF6', '#64748B'];

interface StatCardProps {
  title: string;
  value: string;
  subtext?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  icon: React.ElementType;
  color: string;
  loading?: boolean;
}

const StatCard = ({ title, value, subtext, trend, trendValue, icon: Icon, color, loading }: StatCardProps) => (
  <Card className="flex flex-col justify-between h-44 relative overflow-hidden transition-all hover:shadow-xl group">
    {loading && (
        <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
        </div>
    )}
    <div className="flex justify-between items-start">
      <div>
        <p className="text-secondary text-[11px] font-bold uppercase tracking-widest mb-1">{title}</p>
        <h3 className="text-2xl font-black text-dark tracking-tighter leading-tight">{value}</h3>
      </div>
      <div className={`p-3 rounded-2xl ${color} shadow-lg shadow-current/20 group-hover:scale-110 transition-transform`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
    </div>
    <div className="mt-auto">
        {trendValue && (
            <div className="flex items-center gap-1.5 text-[11px] mb-2">
                <span className={`flex items-center font-black px-2 py-0.5 rounded-full ${trend === 'up' ? 'bg-emerald-50 text-emerald-600' : trend === 'down' ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-500'}`}>
                    {trend === 'up' ? <ArrowUpRight className="w-3 h-3 mr-0.5" /> : trend === 'down' ? <ArrowDownRight className="w-3 h-3 mr-0.5" /> : null}
                    {trendValue}
                </span>
                <span className="text-gray-400 font-medium italic">vs mês ant.</span>
            </div>
        )}
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{subtext}</p>
    </div>
    <div className={`absolute bottom-0 left-0 w-full h-1.5 ${color} opacity-20 group-hover:opacity-100 transition-opacity`}></div>
  </Card>
);

export const FinancialDashboard = () => {
  const { userData } = useAuth();
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
      const fetchData = async () => {
          if (!userData?.tenantId) return;
          setLoading(true);
          try {
              const q = query(collection(db, "transactions"), where("tenantId", "==", userData.tenantId));
              const snapshot = await getDocs(q);
              const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
              setTransactions(data);
          } catch (error) {
              console.error("Erro ao carregar dashboard:", error);
          } finally {
              setLoading(false);
          }
      };
      fetchData();
  }, [userData]);

  const stats = useMemo(() => {
      const now = new Date();
      const currentMonth = now.getUTCMonth();
      const currentYear = now.getUTCFullYear();
      const todayStr = now.toISOString().split('T')[0];
      
      const prevMonthDate = new Date(now);
      prevMonthDate.setUTCMonth(now.getUTCMonth() - 1);
      const prevMonth = prevMonthDate.getUTCMonth();
      const prevYear = prevMonthDate.getUTCFullYear();

      const tomorrow = new Date(now);
      tomorrow.setDate(now.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];

      let monthlyRevenue = 0;   
      let monthlyExpenses = 0;  
      
      const natureMap: Record<string, number> = {};
      const fixedVarMap: Record<string, number> = { FIXED: 0, VARIABLE: 0 };
      
      const apAlerts = { overdue: 0, todayTomorrow: 0, weekForecast: 0 };
      const apList: Transaction[] = [];

      const arAging = { low: 0, medium: 0, high: 0 };
      const arMethod = { card: 0, crediario: 0, other: 0 };
      const arForecast = { next7: 0, next15: 0, next30: 0 };

      // 5. DFC Accumulators (Regime de Caixa)
      const dfc = { inflowOp: 0, outflowOp: 0, outflowInv: 0, outflowFin: 0 };

      // 6. Efficiency KPIs (Weighted Averages)
      const efficiency = {
          curr: { pmrSum: 0, pmpSum: 0, incomeTotal: 0, expenseTotal: 0 },
          prev: { pmrSum: 0, pmpSum: 0, incomeTotal: 0, expenseTotal: 0 }
      };

      transactions.forEach(t => {
          const dateAccrual = new Date(t.dateAccrual);
          const tMonth = dateAccrual.getUTCMonth();
          const tYear = dateAccrual.getUTCFullYear();
          const dateDue = new Date(t.dateDue);
          const dateDueStr = t.dateDue.split('T')[0];
          
          const isCurrentMonth = tMonth === currentMonth && tYear === currentYear;
          const isPrevMonth = tMonth === prevMonth && tYear === prevYear;

          // Prazo em dias (Vencimento - Emissão)
          const termDays = Math.max(0, Math.ceil((dateDue.getTime() - dateAccrual.getTime()) / (1000 * 3600 * 24)));

          // 1. DRE Logic (Competência)
          if (isCurrentMonth) {
              if (t.type === 'INCOME') monthlyRevenue += t.amount;
              else if (t.type === 'EXPENSE' && t.dreType !== 'INVESTMENT') {
                  monthlyExpenses += t.amount;
                  const catDef = EXPENSE_CATEGORIES.find(c => c.name === t.category);
                  if (catDef) {
                      const subName = catDef.subcategory.split('.')[1]?.trim() || t.category;
                      natureMap[subName] = (natureMap[subName] || 0) + t.amount;
                      if (catDef.macroType === 'FIXED' || catDef.macroType === 'VARIABLE') {
                        fixedVarMap[catDef.macroType] += t.amount;
                      }
                  }
              }
          }

          // 2. Contas a Pagar (AP) - Alertas Curtíssimo Prazo
          if (t.type === 'EXPENSE' && t.status !== 'PAGO') {
              if (dateDueStr < todayStr) apAlerts.overdue += t.amount;
              if (dateDueStr === todayStr || dateDueStr === tomorrowStr) apAlerts.todayTomorrow += t.amount;
              
              const diffDaysDue = Math.ceil((dateDue.getTime() - now.getTime()) / (1000 * 3600 * 24));
              if (diffDaysDue >= 0 && diffDaysDue <= 7) apAlerts.weekForecast += t.amount;
              if (diffDaysDue <= 7) apList.push(t);
          }

          // 3. Contas a Receber (AR) - Aging & Liquidez
          if (t.type === 'INCOME' && t.status !== 'PAGO') {
              const diffDaysAtraso = Math.ceil((now.getTime() - dateDue.getTime()) / (1000 * 3600 * 24));
              
              if (diffDaysAtraso > 0) {
                  if (diffDaysAtraso <= 7) arAging.low += t.amount;
                  else if (diffDaysAtraso <= 30) arAging.medium += t.amount;
                  else arAging.high += t.amount;
              } else {
                  const daysToReceive = Math.abs(diffDaysAtraso);
                  if (daysToReceive <= 7) arForecast.next7 += t.amount;
                  if (daysToReceive <= 15) arForecast.next15 += t.amount;
                  if (daysToReceive <= 30) arForecast.next30 += t.amount;
              }

              const method = t.paymentMethod?.toLowerCase() || '';
              if (method.includes('cartão')) arMethod.card += t.amount;
              else if (method.includes('crediário') || method.includes('boleto')) arMethod.crediario += t.amount;
              else arMethod.other += t.amount;
          }

          // 5. DFC Logic (Regime de Caixa - Dinheiro na Mão)
          if (t.status === 'PAGO' && t.datePayment) {
              const dPay = new Date(t.datePayment);
              if (dPay.getUTCMonth() === currentMonth && dPay.getUTCFullYear() === currentYear) {
                  const value = t.amountPaid || t.amount;
                  if (t.type === 'INCOME') {
                      dfc.inflowOp += value;
                  } else {
                      if (t.dfcClass === 'OPERATIONAL_OUTFLOW') dfc.outflowOp += value;
                      else if (t.dfcClass === 'INVESTMENT_OUTFLOW') dfc.outflowInv += value;
                      else if (t.dfcClass === 'FINANCING_OUTFLOW') dfc.outflowFin += value;
                  }
              }
          }

          // 6. Efficiency Logic (Cálculo Ponderado PMR/PMP)
          if (isCurrentMonth) {
              if (t.type === 'INCOME') {
                  efficiency.curr.pmrSum += (t.amount * termDays);
                  efficiency.curr.incomeTotal += t.amount;
              } else if (t.type === 'EXPENSE') {
                  efficiency.curr.pmpSum += (t.amount * termDays);
                  efficiency.curr.expenseTotal += t.amount;
              }
          } else if (isPrevMonth) {
              if (t.type === 'INCOME') {
                  efficiency.prev.pmrSum += (t.amount * termDays);
                  efficiency.prev.incomeTotal += t.amount;
              } else if (t.type === 'EXPENSE') {
                  efficiency.prev.pmpSum += (t.amount * termDays);
                  efficiency.prev.expenseTotal += t.amount;
              }
          }
      });

      const netProfit = monthlyRevenue - monthlyExpenses;
      const netMargin = monthlyRevenue > 0 ? (netProfit / monthlyRevenue) * 100 : 0;
      const opCashFlow = dfc.inflowOp - dfc.outflowOp;
      const totalCashVariation = opCashFlow - dfc.outflowInv - dfc.outflowFin;

      // Final Efficiency Calc
      const pmrCurr = efficiency.curr.incomeTotal > 0 ? Math.round(efficiency.curr.pmrSum / efficiency.curr.incomeTotal) : 0;
      const pmpCurr = efficiency.curr.expenseTotal > 0 ? Math.round(efficiency.curr.pmpSum / efficiency.curr.expenseTotal) : 0;
      const pmrPrev = efficiency.prev.incomeTotal > 0 ? Math.round(efficiency.prev.pmrSum / efficiency.prev.incomeTotal) : 0;
      const pmpPrev = efficiency.prev.expenseTotal > 0 ? Math.round(efficiency.prev.pmpSum / efficiency.prev.expenseTotal) : 0;

      return { 
          monthlyRevenue, monthlyExpenses, netProfit, netMargin, 
          natureData: Object.entries(natureMap).map(([name, value]) => ({ name, value })),
          fixedVarData: Object.entries(fixedVarMap).map(([name, value]) => ({ name: name === 'FIXED' ? 'Custo Fixo' : 'Custo Variável', value, key: name })),
          apAlerts,
          apList: apList.sort((a,b) => a.dateDue.localeCompare(b.dateDue)).slice(0, 5),
          arAging: [
              { name: '0-7 dias', value: arAging.low, fill: '#F59E0B' },
              { name: '8-30 dias', value: arAging.medium, fill: '#F97316' },
              { name: '30+ dias', value: arAging.high, fill: '#F43F5E' }
          ],
          arMethod,
          arForecast,
          dfc: { ...dfc, opCashFlow, totalCashVariation },
          efficiency: {
              pmr: { current: pmrCurr, prev: pmrPrev },
              pmp: { current: pmpCurr, prev: pmpPrev },
              cycle: { current: pmrCurr - pmpCurr, prev: pmrPrev - pmpPrev }
          }
      };
  }, [transactions]);

  return (
    <div className="space-y-10 animate-fade-in pb-20">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-6">
        <div>
            <div className="flex items-center gap-2 mb-1">
                <LayoutDashboard className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-black text-dark tracking-tight">Painel Financeiro Integrado</h2>
            </div>
            <p className="text-sm text-secondary font-medium">Lógica de DRE (Competência), DFC (Caixa) e Eficiência Operacional.</p>
        </div>
        <div className="flex gap-3">
             <Button onClick={() => setIsIncomeModalOpen(true)} variant="outline" className="gap-2 border-emerald-200 text-emerald-600 hover:bg-emerald-50">
                <Plus className="w-4 h-4" /> Nova Venda (PDV)
            </Button>
             <Button onClick={() => setIsExpenseModalOpen(true)} className="gap-2 shadow-lg shadow-primary/20">
                <Plus className="w-4 h-4" /> Novo Gasto
            </Button>
        </div>
      </div>

      <ExpenseForm isOpen={isExpenseModalOpen} onClose={() => setIsExpenseModalOpen(false)} onSuccess={() => { setIsExpenseModalOpen(false); window.location.reload(); }} />
      <IncomeForm isOpen={isIncomeModalOpen} onClose={() => setIsIncomeModalOpen(false)} onSuccess={() => { setIsIncomeModalOpen(false); window.location.reload(); }} />

      {/* 1. INDICADORES FINANCEIROS (DRE - COMPETÊNCIA) */}
      <div className="space-y-4">
          <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" /> 1. Indicadores de Resultado (DRE)
              </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Receita Mensal" value={formatCurrency(stats.monthlyRevenue)} subtext="Vendas Brutas faturadas" icon={Receipt} color="bg-emerald-500" trend="up" trendValue="12%" loading={loading} />
            <StatCard title="Despesas Totais" value={formatCurrency(stats.monthlyExpenses)} subtext="Custos Operacionais" icon={ArrowDownRight} color="bg-rose-500" loading={loading} />
            <StatCard title="Lucro Líquido" value={formatCurrency(stats.netProfit)} subtext="Resultado Econômico" icon={TrendingUp} color="bg-indigo-600" loading={loading} />
            <StatCard title="Margem Líquida" value={`${stats.netMargin.toFixed(1)}%`} subtext="Eficiência do Negócio" icon={Activity} color="bg-amber-500" loading={loading} />
          </div>
      </div>

      {/* 6. INDICADORES DE EFICIÊNCIA (KPIs AVANÇADOS) */}
      <div className="space-y-4">
          <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Clock9 className="w-4 h-4" /> 2. Ciclo Financeiro & Eficiência
              </h3>
              <Badge variant="neutral">PMR vs PMP</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* PMR */}
              <Card className="flex flex-col justify-between p-6 hover:border-emerald-200 transition-all group">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Prazo Médio Recebimento (PMR)</p>
                        <h4 className="text-3xl font-black text-slate-800">{stats.efficiency.pmr.current} <span className="text-xs text-slate-400 font-bold uppercase">dias</span></h4>
                    </div>
                    <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600 group-hover:scale-110 transition-transform"><ArrowUpCircle className="w-5 h-5" /></div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Mês Anterior: {stats.efficiency.pmr.prev} dias</span>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${stats.efficiency.pmr.current <= stats.efficiency.pmr.prev ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                        {stats.efficiency.pmr.current <= stats.efficiency.pmr.prev ? 'Reduziu' : 'Aumentou'}
                    </span>
                  </div>
              </Card>

              {/* PMP */}
              <Card className="flex flex-col justify-between p-6 hover:border-indigo-200 transition-all group">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Prazo Médio Pagamento (PMP)</p>
                        <h4 className="text-3xl font-black text-slate-800">{stats.efficiency.pmp.current} <span className="text-xs text-slate-400 font-bold uppercase">dias</span></h4>
                    </div>
                    <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600 group-hover:scale-110 transition-transform"><ArrowDownCircle className="w-5 h-5" /></div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Mês Anterior: {stats.efficiency.pmp.prev} dias</span>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${stats.efficiency.pmp.current >= stats.efficiency.pmp.prev ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                        {stats.efficiency.pmp.current >= stats.efficiency.pmp.prev ? 'Aumentou' : 'Reduziu'}
                    </span>
                  </div>
              </Card>

              {/* Ciclo de Caixa (Gap) */}
              <Card className={`flex flex-col justify-between p-6 transition-all group ${stats.efficiency.cycle.current > 30 ? 'bg-rose-50 border-rose-100 ring-1 ring-rose-200' : 'bg-white border-slate-100'}`}>
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                        <p className={`text-[10px] font-black uppercase tracking-wider ${stats.efficiency.cycle.current > 30 ? 'text-rose-600' : 'text-slate-400'}`}>Gap do Ciclo Financeiro</p>
                        <h4 className={`text-3xl font-black ${stats.efficiency.cycle.current > 30 ? 'text-rose-700' : 'text-slate-800'}`}>{stats.efficiency.cycle.current} <span className="text-xs font-bold uppercase opacity-50">dias</span></h4>
                    </div>
                    <div className={`p-2 rounded-xl group-hover:scale-110 transition-transform ${stats.efficiency.cycle.current > 30 ? 'bg-rose-600 text-white shadow-lg' : 'bg-amber-50 text-amber-600'}`}>
                        {stats.efficiency.cycle.current > 30 ? <AlertTriangle className="w-5 h-5" /> : <ArrowRightLeft className="w-5 h-5" />}
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-200/20">
                      {stats.efficiency.cycle.current > 0 ? (
                        <p className={`text-[9px] font-bold leading-tight uppercase ${stats.efficiency.cycle.current > 30 ? 'text-rose-600' : 'text-slate-500'}`}>
                            {stats.efficiency.cycle.current > 30 ? 'CRÍTICO: PMR muito acima do PMP. Você precisa de capital próprio.' : 'Atenção: Você paga fornecedores antes de receber clientes.'}
                        </p>
                      ) : (
                        <p className="text-[9px] font-bold text-emerald-600 leading-tight uppercase">Cenário Ideal: Você opera com o dinheiro do fornecedor.</p>
                      )}
                  </div>
              </Card>
          </div>
      </div>

      {/* 2 & 3. OPERACIONAL DE CURTO PRAZO (AP & AR) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* CONTAS A PAGAR (AP) */}
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Landmark className="w-4 h-4" /> 3. Contas a Pagar (Curto Prazo)
                </h3>
            </div>
            <div className="grid grid-cols-3 gap-4">
                <div className={`p-4 rounded-xl border flex flex-col justify-between h-28 ${stats.apAlerts.overdue > 0 ? 'bg-rose-100 border-rose-200' : 'bg-white border-slate-100 shadow-sm'}`}>
                    <span className="text-[9px] font-black text-rose-600 uppercase">Vencidas (Alerta)</span>
                    <p className="text-xl font-black text-rose-700 leading-tight">{formatCurrency(stats.apAlerts.overdue)}</p>
                    <AlertCircle className={`w-4 h-4 ${stats.apAlerts.overdue > 0 ? 'text-rose-600' : 'text-slate-200'}`} />
                </div>
                <div className="p-4 rounded-xl border bg-white border-slate-100 shadow-sm flex flex-col justify-between h-28">
                    <span className="text-[9px] font-black text-amber-600 uppercase">Hoje e Amanhã</span>
                    <p className="text-xl font-black text-slate-800 leading-tight">{formatCurrency(stats.apAlerts.todayTomorrow)}</p>
                    <Clock className="w-4 h-4 text-amber-400" />
                </div>
                <div className="p-4 rounded-xl border bg-slate-900 border-slate-800 shadow-sm flex flex-col justify-between h-28">
                    <span className="text-[9px] font-black text-indigo-400 uppercase">Esta Semana</span>
                    <p className="text-xl font-black text-white leading-tight">{formatCurrency(stats.apAlerts.weekForecast)}</p>
                    <Calendar className="w-4 h-4 text-indigo-400" />
                </div>
            </div>
            <Card className="p-0 overflow-hidden">
                <div className="bg-slate-50 px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-500 uppercase">Próximos Vencimentos</span>
                </div>
                <div className="divide-y divide-slate-50">
                    {stats.apList.map(t => (
                        <div key={t.id} className="px-4 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer group">
                            <div className="flex items-center gap-3">
                                <div className={`w-1.5 h-8 rounded-full ${t.dateDue.split('T')[0] < new Date().toISOString().split('T')[0] ? 'bg-rose-600' : 'bg-amber-400'}`}></div>
                                <div><p className="text-xs font-bold text-slate-800 truncate max-w-[150px]">{t.description}</p><p className="text-[9px] text-slate-400 font-medium uppercase">{new Date(t.dateDue).toLocaleDateString('pt-BR')} • {t.provider}</p></div>
                            </div>
                            <span className="text-xs font-black text-slate-700">{formatCurrency(t.amount)}</span>
                        </div>
                    ))}
                    {stats.apList.length === 0 && <div className="p-8 text-center text-xs text-slate-400 italic">Nenhum pagamento pendente.</div>}
                </div>
            </Card>
        </div>

        {/* CONTAS A RECEBER (AR) */}
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Wallet className="w-4 h-4" /> 4. Contas a Receber (Liquidez)
                </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card title="Aging (Inadimplência)" className="h-full">
                    <div className="h-32 w-full mt-2">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stats.arAging} layout="vertical" margin={{ left: -20 }}>
                                <XAxis type="number" hide /><YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#64748B'}} width={70} />
                                <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{borderRadius: '8px', fontSize: '10px'}} />
                                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={15} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
                <Card title="Recebimentos Futuros">
                    <div className="space-y-3 mt-2">
                        {[{ label: 'Próximos 7 dias', val: stats.arForecast.next7 }, { label: 'Próximos 15 dias', val: stats.arForecast.next15 }, { label: 'Próximos 30 dias', val: stats.arForecast.next30 }].map(item => (
                            <div key={item.label} className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                                <span className="text-[10px] font-bold text-slate-500 uppercase">{item.label}</span>
                                <span className="text-xs font-black text-slate-800">{formatCurrency(item.val)}</span>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><CreditCard className="w-4 h-4" /></div>
                            <div><p className="text-[10px] font-bold text-slate-400 uppercase">Cartões (Risco Zero)</p><p className="text-sm font-black text-slate-800">{formatCurrency(stats.arMethod.card)}</p></div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-rose-50 text-rose-600 rounded-lg"><ShieldAlert className="w-4 h-4" /></div>
                            <div><p className="text-[10px] font-bold text-slate-400 uppercase">Crediário (Risco Alto)</p><p className="text-sm font-black text-slate-800">{formatCurrency(stats.arMethod.crediario)}</p></div>
                        </div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl flex flex-col justify-center">
                         <p className="text-[9px] font-bold text-slate-400 uppercase mb-2">Composição de Carteira</p>
                         <div className="flex items-center gap-2">
                             <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden flex">
                                 <div className="h-full bg-blue-500" style={{ width: `${(stats.arMethod.card / (stats.arMethod.card + stats.arMethod.crediario || 1)) * 100}%` }}></div>
                                 <div className="h-full bg-rose-500" style={{ width: `${(stats.arMethod.crediario / (stats.arMethod.card + stats.arMethod.crediario || 1)) * 100}%` }}></div>
                             </div>
                             <span className="text-[10px] font-black text-slate-600">{(stats.arMethod.card / (stats.arMethod.card + stats.arMethod.crediario || 1) * 100).toFixed(0)}% Sólido</span>
                         </div>
                    </div>
                </div>
            </div>
        </div>
      </div>

      {/* 5. GESTÃO DE CAIXA (DFC - O REAL) */}
      <div className="space-y-4">
          <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <ArrowRightLeft className="w-4 h-4" /> 5. Gestão de Caixa (DFC - Dinheiro Real)
              </h3>
              <Badge variant="success">Liquidez Imediata</Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Demonstration Table (Waterfall logic) */}
              <Card className="lg:col-span-7 p-0 overflow-hidden border-none shadow-xl">
                  <div className="bg-slate-900 px-6 py-4 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-white/10 rounded-lg text-white"><DollarSign className="w-5 h-5" /></div>
                        <span className="text-sm font-black text-white uppercase tracking-wider">Demonstrativo de Fluxo de Caixa</span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-3 py-1 rounded-full uppercase">Mês Atual</span>
                  </div>
                  
                  <div className="p-6 bg-white space-y-1">
                      <div className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-xl transition-colors">
                          <div className="flex items-center gap-3 text-sm font-bold text-slate-600">
                              <PlusCircle className="w-4 h-4 text-emerald-500" />
                              (+) Entradas Operacionais (Vendas Liquidadas)
                          </div>
                          <span className="font-black text-emerald-600">{formatCurrency(stats.dfc.inflowOp)}</span>
                      </div>
                      
                      <div className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-xl transition-colors">
                          <div className="flex items-center gap-3 text-sm font-bold text-slate-600">
                              <MinusCircle className="w-4 h-4 text-rose-500" />
                              (-) Saídas Operacionais (Fornecedores/Luz/Salários)
                          </div>
                          <span className="font-black text-rose-600">-{formatCurrency(stats.dfc.outflowOp)}</span>
                      </div>

                      {/* DESTAQUE: Geração de Caixa Operacional */}
                      <div className="flex justify-between items-center p-5 bg-indigo-50 border-y border-indigo-100 my-4 shadow-inner">
                          <div className="flex items-center gap-3 text-sm font-black text-indigo-900 uppercase tracking-tight">
                              <Activity className="w-5 h-5 text-indigo-600" />
                              (=) GERAÇÃO DE CAIXA OPERACIONAL (LIQUIDEZ)
                          </div>
                          <span className={`text-xl font-black ${stats.dfc.opCashFlow >= 0 ? 'text-indigo-700' : 'text-rose-600'}`}>
                            {formatCurrency(stats.dfc.opCashFlow)}
                          </span>
                      </div>

                      <div className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-xl transition-colors">
                          <div className="flex items-center gap-3 text-sm font-bold text-slate-600">
                              <TrendingDown className="w-4 h-4 text-amber-500" />
                              (-) Investimentos (Máquinas/Obras/Equipamentos)
                          </div>
                          <span className="font-black text-amber-600">-{formatCurrency(stats.dfc.outflowInv)}</span>
                      </div>

                      <div className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-xl transition-colors">
                          <div className="flex items-center gap-3 text-sm font-bold text-slate-600">
                              <ArrowRightLeft className="w-4 h-4 text-slate-400" />
                              (+/-) Financiamentos / Empréstimos / Distribuição
                          </div>
                          <span className="font-black text-slate-700">-{formatCurrency(stats.dfc.outflowFin)}</span>
                      </div>

                      <div className="h-px bg-slate-100 my-4" />

                      <div className="flex justify-between items-center p-5 bg-slate-900 text-white rounded-2xl shadow-lg transform scale-[1.02] transition-transform">
                          <div className="text-sm font-black uppercase tracking-widest">Saldo Final (Variação de Caixa no Mês)</div>
                          <span className={`text-2xl font-black ${stats.dfc.totalCashVariation >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {formatCurrency(stats.dfc.totalCashVariation)}
                          </span>
                      </div>
                  </div>
              </Card>

              {/* DFC Insight Card */}
              <div className="lg:col-span-5 space-y-6">
                  <div className="bg-emerald-50 border border-emerald-100 p-8 rounded-3xl flex flex-col justify-between h-full group hover:shadow-2xl transition-all border-dashed">
                      <div>
                          <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-emerald-200">
                              <TrendingUp className="w-6 h-6" />
                          </div>
                          <h4 className="text-xl font-black text-emerald-900 leading-tight mb-4">
                            Saúde Financeira: <span className="text-emerald-600">{formatCurrency(stats.dfc.opCashFlow)}</span> gerados.
                          </h4>
                          <p className="text-sm text-emerald-800/70 leading-relaxed mb-6">
                            Sua ótica produziu este montante em dinheiro vivo após pagar todas as obrigações para manter a porta aberta.
                          </p>
                      </div>
                      <div className="pt-6 border-t border-emerald-200/50">
                        <div className="flex justify-between items-center text-[10px] font-black text-emerald-700 uppercase tracking-widest mb-2">
                            <span>Eficiência de Caixa (Lucro em $)</span>
                            <span>{stats.netProfit > 0 ? ((stats.dfc.opCashFlow / stats.netProfit) * 100).toFixed(0) : 0}%</span>
                        </div>
                        <div className="w-full h-2.5 bg-emerald-200/50 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-emerald-600 rounded-full transition-all duration-1000" 
                                style={{ width: `${Math.min(Math.max((stats.dfc.opCashFlow / (stats.netProfit || 1)) * 100, 0), 100)}%` }} 
                            />
                        </div>
                        <p className="text-[9px] text-emerald-600 mt-2 font-medium italic">
                            Dica: Se este valor for menor que 80%, seu lucro está "preso" no parcelamento ou estoque.
                        </p>
                      </div>
                  </div>
              </div>
          </div>
      </div>
    </div>
  );
};
