
import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Header } from '../../layout/Header';
import { FinancialDashboard } from './FinancialDashboard';
import { FinancialReports } from './FinancialReports';
import { ExpenseForm } from './ExpenseForm';
import { IncomeForm } from './IncomeForm';
import { ExpensesList } from './ExpensesList';
import { TransactionDetailModal } from './TransactionDetailModal';
import { Card } from '../../ui/Card';
import { Badge } from '../../ui/Badge';
import { formatCurrency } from '../../../lib/utils/formatCurrency';
import { 
    Filter, Plus, Repeat, Layers, Calendar, ChevronDown, 
    AlertTriangle, Trash2, Loader2, Zap, TrendingUp, 
    Building, CheckCircle, Clock, Info, BarChart3, ListFilter, CreditCard, Search, 
    ArrowUpCircle, Wallet, PiggyBank, Target, ShieldAlert, BarChart, CalendarCheck, TrendingDown, Eye, ArrowRightCircle,
    Layers2, ArrowDownCircle, Activity, Receipt
} from 'lucide-react';
import { Transaction, PaymentCondition } from '../../../types';
import { Button } from '../../ui/Button';
import { useAuth } from '../../../context/AuthContext';
import { collection, query, where, getDocs } from 'firebase/firestore'; 
import { db } from '../../../lib/firebase/client';
import { markAsPaid } from '../../../lib/firebase/financial';
import { EXPENSE_CATEGORIES } from '../../../constants';

// --- INDICADORES PARA CONTAS A PAGAR (AP) ---
const FinancialSmartIndicators = ({ transactions }: { transactions: Transaction[] }) => {
    const analysis = useMemo(() => {
        const todayStr = new Date().toISOString().split('T')[0];
        let dueTodayTotal = 0;
        let fixedTotal = 0;
        let variableTotal = 0;
        let installmentTotal = 0;
        let recurringTotal = 0;
        let total = 0;
        const providerMap: Record<string, number> = {};

        transactions.forEach(t => {
            const tDateStr = t.dateDue.split('T')[0];
            if (tDateStr === todayStr && t.status === 'PENDENTE') dueTodayTotal += t.amount;
            
            const catDef = EXPENSE_CATEGORIES.find(c => c.name === t.category);
            const macro = catDef?.macroType || 'FIXED';
            if (macro === 'FIXED') fixedTotal += t.amount;
            else if (macro === 'VARIABLE') variableTotal += t.amount;

            if (t.paymentCondition === 'INSTALLMENT' || (t.totalInstallments && t.totalInstallments > 1)) installmentTotal += t.amount;
            else if (t.paymentCondition === 'RECURRING') recurringTotal += t.amount;
            
            total += t.amount;
            if (t.provider) providerMap[t.provider] = (providerMap[t.provider] || 0) + t.amount;
        });

        const totalBase = total || 1;
        return { 
            dueTodayTotal, 
            fixedPercent: Math.round((fixedTotal / totalBase) * 100),
            variablePercent: Math.round((variableTotal / totalBase) * 100),
            instPercent: Math.round((installmentTotal / (installmentTotal + recurringTotal || 1)) * 100),
            recPercent: Math.round((recurringTotal / (installmentTotal + recurringTotal || 1)) * 100),
            topProviders: Object.entries(providerMap).sort(([, a], [, b]) => b - a).slice(0, 3).map(([name, amount], index) => ({ id: index, name, amount }))
        };
    }, [transactions]);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 animate-fade-in mb-8">
            <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-widest flex items-center gap-2"><Building className="w-3.5 h-3.5" /> Rigidez (Fixos)</h4>
                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${analysis.fixedPercent > 45 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>{analysis.fixedPercent > 45 ? 'PESADA' : 'LEVE'}</span>
                </div>
                <div className="my-2">
                    <p className="text-2xl font-black text-slate-800">{analysis.fixedPercent}%</p>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden flex mt-2">
                        <div className="h-full bg-slate-400" style={{ width: `${analysis.fixedPercent}%` }}></div>
                        <div className="h-full bg-emerald-50" style={{ width: `${analysis.variablePercent}%` }}></div>
                    </div>
                </div>
            </div>
            <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-widest flex items-center gap-2"><Clock className="w-3.5 h-3.5" /> Dívida Passageira</h4>
                    <span className="text-[9px] px-2 py-0.5 rounded-full font-bold bg-indigo-50 text-indigo-600">{analysis.instPercent}% PARCELAS</span>
                </div>
                <div className="my-2">
                    <p className="text-2xl font-black text-indigo-800">{analysis.instPercent}%</p>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden flex mt-2">
                        <div className="h-full bg-indigo-500" style={{ width: `${analysis.instPercent}%` }}></div>
                        <div className="h-full bg-slate-200" style={{ width: `${analysis.recPercent}%` }}></div>
                    </div>
                </div>
            </div>
            <div className={`rounded-xl p-5 border flex flex-col justify-between relative overflow-hidden ${analysis.dueTodayTotal > 0 ? 'bg-rose-50 border-rose-100' : 'bg-white border-gray-100 shadow-sm'}`}>
                {analysis.dueTodayTotal > 0 && <div className="absolute top-0 left-0 w-1.5 h-full bg-rose-500"></div>}
                <h4 className={`font-bold text-[10px] uppercase tracking-widest flex items-center gap-2 mb-2 ${analysis.dueTodayTotal > 0 ? 'text-rose-800' : 'text-slate-400'}`}><Zap className="w-3.5 h-3.5" /> Vencendo Hoje</h4>
                <p className={`text-2xl font-black ${analysis.dueTodayTotal > 0 ? 'text-rose-700' : 'text-slate-800'}`}>{formatCurrency(analysis.dueTodayTotal)}</p>
            </div>
            <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
                <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-3"><TrendingUp className="w-3.5 h-3.5 text-amber-500" /> Principais Credores</h4>
                <div className="space-y-2">
                    {analysis.topProviders.map((prov) => (
                        <div key={prov.id} className="flex items-center justify-between text-[11px]">
                            <span className="text-slate-600 font-bold truncate max-w-[55%]">{prov.name}</span>
                            <span className="font-black text-slate-800">{formatCurrency(prov.amount)}</span>
                        </div>
                    ))}
                    {analysis.topProviders.length === 0 && <p className="text-[10px] text-slate-300 py-2">Sem credores</p>}
                </div>
            </div>
        </div>
    );
};

const ReceivableSmartIndicators = ({ allTransactions }: { allTransactions: Transaction[] }) => {
    const analysis = useMemo(() => {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayStr = now.toISOString().split('T')[0];
        
        let totalMonthSalesAccrual = 0; 
        let totalMonthInflowCash = 0;   
        let confirmedToday = 0;
        let anticipationPotential = 0;
        let criticalOverdue = 0;
        
        let agingBins = { overdue: 0, d30: 0, d60: 0, d90: 0, plus: 0 };
        let totalReceivableValue = 0;

        allTransactions.forEach(t => {
            if (t.type !== 'INCOME') return;
            
            const dateAccrual = new Date(t.dateAccrual);
            const datePayment = t.datePayment ? new Date(t.datePayment) : null;
            const dateDue = new Date(t.dateDue);
            const amount = t.amount || 0;
            const amountPaid = t.amountPaid || 0;
            const isPaid = t.status === 'PAGO';

            // DRE: Se a venda foi feita neste mês
            if (dateAccrual.getUTCMonth() === currentMonth && dateAccrual.getUTCFullYear() === currentYear) {
                totalMonthSalesAccrual += amount;
            }

            // DFC: Se o dinheiro caiu de fato neste mês
            if (isPaid && datePayment && datePayment.getUTCMonth() === currentMonth && datePayment.getUTCFullYear() === currentYear) {
                totalMonthInflowCash += (amountPaid || amount);
            }

            if (isPaid && t.datePayment?.startsWith(todayStr)) confirmedToday += (amountPaid || amount);
            if (!isPaid && t.paymentMethod?.toLowerCase().includes('cartão') && dateDue > now) anticipationPotential += amount;
            
            if (!isPaid) {
                totalReceivableValue += amount;
                const tDateStr = t.dateDue.split('T')[0];
                const tDateObj = new Date(tDateStr + 'T12:00:00');
                const diffTime = tDateObj.getTime() - todayStart.getTime();
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                if (diffDays < 0) {
                    agingBins.overdue += amount;
                    if (diffDays <= -30) criticalOverdue += amount;
                } else if (diffDays <= 30) {
                    agingBins.d30 += amount;
                } else if (diffDays <= 60) {
                    agingBins.d60 += amount;
                } else if (diffDays <= 90) {
                    agingBins.d90 += amount;
                } else {
                    agingBins.plus += amount;
                }
            }
        });

        const cashConversion = totalMonthSalesAccrual > 0 ? (totalMonthInflowCash / totalMonthSalesAccrual) * 100 : 0;

        return { 
            totalMonthSalesAccrual, 
            totalMonthInflowCash, 
            confirmedToday, 
            cashConversion, 
            anticipationPotential, 
            criticalOverdue, 
            agingBins, 
            totalReceivableValue 
        };
    }, [allTransactions]);

    return (
        <div className="space-y-8 animate-fade-in mb-10">
            <div>
                <h3 className="text-[11px] font-black uppercase tracking-widest text-indigo-600 mb-4 flex items-center gap-2">
                    <Activity className="w-4 h-4" /> Desempenho Mensal (DRE vs DFC)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white rounded-2xl p-6 border border-indigo-100 shadow-sm relative overflow-hidden group hover:border-indigo-300 transition-all">
                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><Receipt className="w-12 h-12 text-indigo-600" /></div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Vendas (Competência)</p>
                        <h4 className="text-2xl font-black text-indigo-600">{formatCurrency(analysis.totalMonthSalesAccrual)}</h4>
                        <p className="text-[9px] text-slate-400 mt-2 font-medium">Total faturado no mês</p>
                    </div>
                    <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm relative overflow-hidden group hover:border-emerald-300 transition-all">
                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><Wallet className="w-12 h-12 text-emerald-600" /></div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Entradas Reais (Caixa)</p>
                        <h4 className="text-2xl font-black text-emerald-600">{formatCurrency(analysis.totalMonthInflowCash)}</h4>
                        <p className="text-[9px] text-emerald-500 mt-2 font-black uppercase tracking-tighter">{analysis.cashConversion.toFixed(1)}% de Conversão</p>
                    </div>
                    <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl flex flex-col justify-between">
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1.5">
                                <Zap className="w-3 h-3 text-amber-400 fill-amber-400" /> Liquidado Hoje
                            </p>
                            <h4 className="text-2xl font-black text-white">{formatCurrency(analysis.confirmedToday)}</h4>
                        </div>
                        <p className="text-[9px] text-slate-500 mt-2 font-medium italic">Crédito efetivo em conta hoje</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                    <h3 className="text-[11px] font-black uppercase tracking-widest text-amber-600 mb-4 flex items-center gap-2">
                        <Target className="w-4 h-4" /> Qualidade do Recebível
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="bg-white p-5 rounded-2xl border border-indigo-50 shadow-sm">
                            <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Antecipação Disponível</p>
                            <p className="text-xl font-black text-slate-800">{formatCurrency(analysis.anticipationPotential)}</p>
                            <p className="text-[8px] text-indigo-500 mt-1 uppercase font-bold">Cartões de crédito a vencer</p>
                        </div>
                        <div className="bg-white p-5 rounded-2xl border border-rose-100 shadow-sm relative overflow-hidden">
                            {analysis.criticalOverdue > 0 && <div className="absolute top-0 right-0 w-8 h-8 bg-rose-500/10 rounded-bl-full flex items-center justify-center"><AlertTriangle className="w-3.5 h-3.5 text-rose-600" /></div>}
                            <p className="text-[9px] font-bold text-rose-400 uppercase mb-1">Risco de Inadimplência</p>
                            <p className="text-xl font-black text-rose-600">{formatCurrency(analysis.criticalOverdue)}</p>
                            <p className="text-[8px] text-rose-400 mt-1 uppercase font-bold">Atrasos superiores a 30 dias</p>
                        </div>
                    </div>
                </div>
                
                <div>
                    <h3 className="text-[11px] font-black uppercase tracking-widest text-indigo-600 mb-4 flex items-center gap-2">
                        <BarChart className="w-4 h-4" /> Aging Detail (Saldo p/ Prazo)
                    </h3>
                    <div className="bg-white rounded-2xl p-6 border border-indigo-100 shadow-sm">
                        <div className="flex items-end gap-3 h-24 mb-4">
                            {[
                                { label: 'Vencidos', val: analysis.agingBins.overdue, color: 'bg-rose-500', risk: 'ALTO' },
                                { label: '0-30d', val: analysis.agingBins.d30, color: 'bg-emerald-500', risk: 'BAIXO' },
                                { label: '31-60d', val: analysis.agingBins.d60, color: 'bg-emerald-400', risk: 'BAIXO' },
                                { label: '61-90d', val: analysis.agingBins.d90, color: 'bg-indigo-400', risk: 'MÉDIO' },
                                { label: '91d+', val: analysis.agingBins.plus, color: 'bg-indigo-600', risk: 'MÉDIO' }
                            ].map((bin, i) => {
                                const heightPercent = analysis.totalReceivableValue > 0 ? (bin.val / analysis.totalReceivableValue) * 100 : 0;
                                return (
                                    <div key={i} className="flex-1 flex flex-col items-center gap-2 group relative">
                                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[9px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 font-bold">
                                            {formatCurrency(bin.val)} ({heightPercent.toFixed(1)}%)
                                        </div>
                                        
                                        <div className="w-full bg-slate-50 rounded-md overflow-hidden flex flex-col justify-end h-full">
                                            <div 
                                                className={`${bin.color} w-full transition-all duration-500 ease-out group-hover:brightness-110`} 
                                                style={{ height: `${Math.max(heightPercent, bin.val > 0 ? 4 : 0)}%` }}
                                            />
                                        </div>
                                        <div className="text-center">
                                            <span className="text-[8px] font-black text-slate-500 uppercase block leading-none">{bin.label}</span>
                                            {bin.val > 0 && <span className="text-[7px] font-bold text-slate-300 block mt-0.5">{heightPercent.toFixed(0)}%</span>}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="pt-4 border-t border-slate-50 flex justify-between items-center">
                            <div className="flex flex-col">
                                <span className="text-[9px] font-bold text-slate-400 uppercase">Total Aberto</span>
                                <span className="text-sm font-black text-slate-800">{formatCurrency(analysis.totalReceivableValue)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const ReceivablesList = ({ transactions, onMarkAsPaid, payingId, onClick }: { transactions: Transaction[], onMarkAsPaid: (t: Transaction) => void, payingId: string | null, onClick: (t: Transaction) => void }) => {
    if (transactions.length === 0) return <div className="p-16 text-center text-slate-400 italic bg-white rounded-2xl border border-dashed border-slate-200">Nenhum recebível para este filtro.</div>;
    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-soft overflow-hidden">
            <div className="p-4 bg-emerald-50/50 border-b border-emerald-100 flex justify-between items-center">
                <h3 className="text-xs font-bold text-emerald-800 uppercase tracking-widest flex items-center gap-2"><Wallet className="w-3.5 h-3.5" /> Listagem de Recebíveis</h3>
                <Badge variant="success">{transactions.length} registros</Badge>
            </div>
            <div className="divide-y divide-gray-50">
                {transactions.map(t => {
                    const todayStr = new Date().toISOString().split('T')[0];
                    const tDateStr = t.dateDue.split('T')[0];
                    const isOverdue = t.status === 'ATRASADO' || (t.status === 'PENDENTE' && tDateStr < todayStr);
                    
                    const d = new Date(t.dateDue);
                    const day = !isNaN(d.getTime()) ? d.getUTCDate() : '--';
                    const month = !isNaN(d.getTime()) ? d.toLocaleString('pt-BR', {month: 'short', timeZone: 'UTC'}) : '---';

                    return (
                        <div key={t.id} onClick={() => onClick(t)} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors group cursor-pointer">
                            <div className="flex items-center gap-4">
                                <div className={`text-center w-12 py-1 rounded-lg border ${isOverdue ? 'bg-rose-50 border-rose-100' : 'bg-slate-50 border-slate-100'}`}>
                                    <span className={`block text-sm font-black ${isOverdue ? 'text-rose-700' : 'text-slate-800'}`}>{day}</span>
                                    <span className="text-[9px] uppercase font-bold text-slate-400">{month}</span>
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-800 leading-tight">{t.description}</p>
                                    <div className="flex gap-2 mt-1.5 items-center">
                                        <Badge variant={t.status === 'PAGO' ? 'success' : isOverdue ? 'danger' : 'warning'}>{isOverdue && t.status !== 'PAGO' ? 'ATRASADO' : t.status}</Badge>
                                        <span className="text-[10px] text-slate-400 flex items-center gap-1 font-medium bg-slate-100 px-2 py-0.5 rounded"><CreditCard className="w-3 h-3" /> {t.paymentMethod || 'A definir'}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-6">
                                <div className="text-right">
                                    <span className={`font-black text-sm block ${t.status === 'PAGO' ? 'text-emerald-600' : 'text-slate-700'}`}>{formatCurrency(t.amount)}</span>
                                    {t.totalInstallments && t.totalInstallments > 1 && (
                                        <span className="text-[9px] text-indigo-500 font-bold uppercase">Parc. {t.installmentNumber}/{t.totalInstallments}</span>
                                    )}
                                </div>
                                {t.status !== 'PAGO' && (
                                    <button onClick={(e) => { e.stopPropagation(); onMarkAsPaid(t); }} className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm border border-emerald-100">
                                        {payingId === t.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const AccountsTable = ({ type }: { type: 'AP' | 'AR' }) => {
    const { userData } = useAuth();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
    const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false);
    const [payingId, setPayingId] = useState<string | null>(null);
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    
    const isAP = type === 'AP';
    const [period, setPeriod] = useState('this_month');
    const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'overdue' | 'paid'>('all');
    const [conditionFilter, setConditionFilter] = useState<'all' | PaymentCondition>('all');

    const fetchTransactions = async () => {
        if (!userData?.tenantId) return;
        setLoading(true);
        try {
            const q = query(collection(db, "transactions"), where("tenantId", "==", userData.tenantId), where("type", "==", isAP ? "EXPENSE" : "INCOME"));
            const snapshot = await getDocs(q);
            const fetchedData: Transaction[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
            fetchedData.sort((a, b) => new Date(a.dateDue).getTime() - new Date(b.dateDue).getTime());
            setTransactions(fetchedData);
        } catch (error) { 
            console.error("Erro:", error);
            if (error instanceof Error && error.message.includes('offline')) {
                setLoading(false);
            }
        } finally { setLoading(false); }
    };

    useEffect(() => { fetchTransactions(); }, [userData, type]);

    const handleMarkAsPaid = async (t: Transaction) => {
        setPayingId(t.id);
        try {
            await markAsPaid(t.id, t.amount);
            setTransactions(prev => prev.map(item => item.id === t.id ? { ...item, status: 'PAGO' as const, datePayment: new Date().toISOString(), amountPaid: item.amount } : item));
        } catch (error) { alert("Erro ao salvar baixa. Verifique sua conexão."); } finally { setPayingId(null); }
    };

    const handleRowClick = (t: Transaction) => {
        setSelectedTransaction(t);
        setIsDetailModalOpen(true);
    };

    const isDateInPeriod = (dateStr: string, p: string) => {
        const today = new Date();
        today.setHours(0,0,0,0);
        const tDateObj = new Date(dateStr.split('T')[0] + 'T12:00:00');

        if (p === 'all') return true;

        switch (p) {
            case 'this_week': {
                const start = new Date(today); start.setDate(today.getDate() - today.getDay());
                const end = new Date(start); end.setDate(start.getDate() + 6);
                return (tDateObj >= start && tDateObj <= end);
            }
            case 'next_week': {
                const start = new Date(today); start.setDate(today.getDate() - today.getDay() + 7);
                const end = new Date(start); end.setDate(start.getDate() + 6);
                return (tDateObj >= start && tDateObj <= end);
            }
            case 'last_month': {
                const lm = new Date(today.getFullYear(), today.getMonth() - 1, 1);
                return (tDateObj.getFullYear() === lm.getFullYear() && tDateObj.getMonth() === lm.getMonth());
            }
            case 'this_month':
                return (tDateObj.getFullYear() === today.getFullYear() && tDateObj.getMonth() === today.getMonth());
            case 'next_month': {
                const nm = new Date(today.getFullYear(), today.getMonth() + 1, 1);
                return (tDateObj.getFullYear() === nm.getFullYear() && tDateObj.getMonth() === nm.getMonth());
            }
        }
        return true;
    };

    const finalFilteredTransactions = useMemo(() => {
        const todayStr = new Date().toISOString().split('T')[0];

        return transactions.filter(t => {
            const tDateStr = t.dateDue.split('T')[0];
            const isOverdue = t.status === 'ATRASADO' || (t.status === 'PENDENTE' && tDateStr < todayStr);
            
            if (statusFilter === 'overdue' && !isOverdue) return false;
            if (statusFilter === 'pending' && (t.status !== 'PENDENTE' || isOverdue)) return false;
            if (statusFilter === 'paid' && t.status !== 'PAGO') return false;

            const tCondition = t.paymentCondition || (t.totalInstallments && t.totalInstallments > 1 ? 'INSTALLMENT' : 'SINGLE');
            if (conditionFilter !== 'all' && tCondition !== conditionFilter) return false;

            // Filtro dinâmico: Mostra se a VENDA foi feita no período OU se o VENCIMENTO cai no período
            if (statusFilter !== 'overdue' && period !== 'all') {
                const accrualInPeriod = isDateInPeriod(t.dateAccrual, period);
                const dueInPeriod = isDateInPeriod(t.dateDue, period);
                if (!accrualInPeriod && !dueInPeriod) return false;
            }
            
            return true;
        });
    }, [transactions, statusFilter, conditionFilter, period]);

    const totals = useMemo(() => {
        const todayStr = new Date().toISOString().split('T')[0];
        
        // Totais de período: Calculados com base na data de competência (venda/gasto)
        // Isso garante que o valor faturado no mês apareça no card "Total Previsto"
        const periodTransactionsByAccrual = transactions.filter(t => isDateInPeriod(t.dateAccrual, period));
        const periodTransactionsByDue = transactions.filter(t => isDateInPeriod(t.dateDue, period));

        return {
            overdue: transactions.filter(t => t.status !== 'PAGO' && t.dateDue.split('T')[0] < todayStr).reduce((a, b) => a + b.amount, 0),
            pending: periodTransactionsByDue.filter(t => t.status === 'PENDENTE').reduce((a, b) => a + b.amount, 0),
            paid: periodTransactionsByDue.filter(t => t.status === 'PAGO').reduce((a, b) => a + (b.amountPaid || b.amount), 0),
            all: periodTransactionsByAccrual.reduce((a, b) => a + b.amount, 0)
        };
    }, [transactions, period]);

    const periodLabel = period === 'all' ? 'Geral' : period === 'this_month' ? 'Mês' : 'Período';

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide w-full xl:w-auto">
                    {[
                        { id: 'last_month', label: 'Mês Anterior' },
                        { id: 'this_month', label: 'Mês Atual' },
                        { id: 'next_month', label: 'Próx. Mês' },
                        { id: 'this_week', label: 'Semana Atual' },
                        { id: 'next_week', label: 'Próx. Semana' },
                        { id: 'all', label: 'Todo Período' }
                    ].map((p) => (
                        <button key={p.id} onClick={() => setPeriod(p.id)}
                            className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all whitespace-nowrap ${period === p.id ? (isAP ? 'bg-primary border-primary' : 'bg-emerald-600 border-emerald-600') + ' text-white shadow-md' : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'}`}>
                            {p.label}
                        </button>
                    ))}
                </div>
                {isAP ? (
                    <Button onClick={() => setIsExpenseModalOpen(true)} className="gap-2 shadow-lg shadow-primary/20"><Plus className="w-4 h-4" /> Nova Despesa</Button>
                ) : (
                    <Button onClick={() => setIsIncomeModalOpen(true)} variant="outline" className="gap-2 text-emerald-600 border-emerald-200 hover:border-emerald-500"><Plus className="w-4 h-4" /> Registrar Receita</Button>
                )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className={`border-l-4 border-l-rose-500 cursor-pointer transition-all hover:shadow-md ${statusFilter === 'overdue' ? 'ring-2 ring-rose-200' : ''}`} onClick={() => setStatusFilter('overdue')}>
                    <p className="text-[10px] text-rose-600 font-bold uppercase mb-1">Total Atrasado (Geral)</p>
                    <h3 className="text-xl font-black text-slate-800">{formatCurrency(totals.overdue)}</h3>
                </Card>
                <Card className={`border-l-4 border-l-amber-400 cursor-pointer transition-all hover:shadow-md ${statusFilter === 'pending' ? 'ring-2 ring-amber-200' : ''}`} onClick={() => setStatusFilter('pending')}>
                    <p className="text-[10px] text-amber-700 font-bold uppercase mb-1">A {isAP ? 'Pagar' : 'Receber'} ({periodLabel})</p>
                    <h3 className="text-xl font-black text-slate-800">{formatCurrency(totals.pending)}</h3>
                </Card>
                <Card className={`border-l-4 border-l-emerald-500 cursor-pointer transition-all hover:shadow-md ${statusFilter === 'paid' ? 'ring-2 ring-emerald-200' : ''}`} onClick={() => setStatusFilter('paid')}>
                    <p className="text-[10px] text-emerald-700 font-bold uppercase mb-1">Realizado ({periodLabel})</p>
                    <h3 className="text-xl font-black text-slate-800">{formatCurrency(totals.paid)}</h3>
                </Card>
                <Card className={`border-l-4 border-l-indigo-500 cursor-pointer transition-all hover:shadow-md ${statusFilter === 'all' ? 'ring-2 ring-indigo-200' : ''}`} onClick={() => setStatusFilter('all')}>
                    <p className="text-[10px] text-indigo-700 font-bold uppercase mb-1">Total Previsto ({periodLabel})</p>
                    <h3 className="text-xl font-black text-slate-800">{formatCurrency(totals.all)}</h3>
                </Card>
            </div>

            <div className="py-2">
                <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-2">
                    <BarChart3 className={`w-5 h-5 ${isAP ? 'text-primary' : 'text-emerald-500'}`} />
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-500">Inteligência Financeira</h3>
                </div>
                {isAP ? <FinancialSmartIndicators transactions={finalFilteredTransactions} /> : <ReceivableSmartIndicators allTransactions={transactions} />}
            </div>

            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div className="flex bg-white p-1 rounded-xl border border-slate-200">
                    <button onClick={() => setStatusFilter('all')} className={`px-4 py-1.5 text-[10px] font-bold rounded-lg ${statusFilter === 'all' ? 'bg-slate-800 text-white' : 'text-slate-500'}`}>TODOS</button>
                    <button onClick={() => setStatusFilter('pending')} className={`px-4 py-1.5 text-[10px] font-bold rounded-lg ${statusFilter === 'pending' ? 'bg-amber-100 text-amber-700' : 'text-slate-500'}`}>ABERTO</button>
                    <button onClick={() => setStatusFilter('paid')} className={`px-4 py-1.5 text-[10px] font-bold rounded-lg ${statusFilter === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'text-slate-500'}`}>LIQUIDADO</button>
                </div>
                <div className="flex bg-white p-1 rounded-xl border border-slate-200">
                    <button onClick={() => setConditionFilter('all')} className={`px-4 py-1.5 text-[10px] font-bold rounded-lg ${conditionFilter === 'all' ? (isAP ? 'bg-indigo-600' : 'bg-emerald-600') + ' text-white' : 'text-slate-400'}`}>QUALQUER NATUREZA</button>
                    <button onClick={() => setConditionFilter('INSTALLMENT')} className={`px-4 py-1.5 text-[10px] font-bold rounded-lg flex items-center gap-2 ${conditionFilter === 'INSTALLMENT' ? 'bg-slate-100 text-slate-800' : 'text-slate-400'}`}><Layers className="w-3 h-3" /> PARCELADOS</button>
                    <button onClick={() => setConditionFilter('RECURRING')} className={`px-4 py-1.5 text-[10px] font-bold rounded-lg flex items-center gap-2 ${conditionFilter === 'RECURRING' ? 'bg-slate-100 text-slate-800' : 'text-slate-400'}`}><Repeat className="w-3 h-3" /> RECORRENTES</button>
                </div>
            </div>

            <ExpenseForm isOpen={isExpenseModalOpen} onClose={() => setIsExpenseModalOpen(false)} onSuccess={() => { setIsExpenseModalOpen(false); fetchTransactions(); }} />
            <IncomeForm isOpen={isIncomeModalOpen} onClose={() => setIsIncomeModalOpen(false)} onSuccess={() => { setIsIncomeModalOpen(false); fetchTransactions(); }} />
            <TransactionDetailModal isOpen={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)} transaction={selectedTransaction} />
            
            {loading ? (
                <div className="p-12 text-center"><Loader2 className="h-8 w-8 animate-spin text-primary inline-block" /></div>
            ) : isAP ? (
                <ExpensesList transactions={finalFilteredTransactions} onMarkAsPaid={handleMarkAsPaid} payingId={payingId} onRowClick={handleRowClick} />
            ) : (
                <ReceivablesList transactions={finalFilteredTransactions} onMarkAsPaid={handleMarkAsPaid} payingId={payingId} onClick={handleRowClick} />
            )}
        </div>
    );
};

export const FinancialModule = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'dashboard';
  return (
    <>
      <Header title="Financeiro" />
      <div className="p-8">
        <div className="flex border-b border-gray-200 mb-6 overflow-x-auto scrollbar-hide">
          {[{id:'dashboard', label:'Visão Geral'}, {id:'ap', label:'A Pagar'}, {id:'ar', label:'A Receber'}, {id:'relatorios', label:'Relatórios Gerenciais'}].map((tab) => (
            <button key={tab.id} onClick={() => setSearchParams({ tab: tab.id })}
              className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${activeTab === tab.id ? 'border-primary text-primary' : 'border-transparent text-secondary hover:text-dark hover:border-gray-300'}`}>
              {tab.label}
            </button>
          ))}
        </div>
        <div>
            {activeTab === 'dashboard' && <FinancialDashboard />}
            {activeTab === 'ap' && <AccountsTable type="AP" />}
            {activeTab === 'ar' && <AccountsTable type="AR" />}
            {activeTab === 'relatorios' && <FinancialReports />}
        </div>
      </div>
    </>
  );
};
