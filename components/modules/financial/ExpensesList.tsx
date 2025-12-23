
import React, { useMemo } from "react";
import { formatCurrency } from "../../../lib/utils/formatCurrency";
import { Repeat, CalendarClock, CreditCard, Building, TrendingUp, Briefcase, DollarSign, Edit2, Trash2, Loader2, CheckCircle } from "lucide-react";
import { Transaction, MacroType } from "../../../types";
import { EXPENSE_CATEGORIES } from "../../../constants";

interface GroupedStructure {
    label: string;
    total: number;
    items: Record<string, Transaction[]>;
    icon: React.ElementType;
    colorClass: string;
}

interface ExpensesListProps {
    transactions: Transaction[];
    onEdit?: (transaction: Transaction) => void;
    onDelete?: (transaction: Transaction) => void;
    onMarkAsPaid?: (transaction: Transaction) => void;
    onRowClick?: (transaction: Transaction) => void;
    deletingId?: string | null;
    payingId?: string | null;
}

export const ExpensesList = ({ transactions, onEdit, onDelete, onMarkAsPaid, onRowClick, deletingId, payingId }: ExpensesListProps) => {
  
  const groupedData = useMemo(() => {
    const structure: Record<MacroType, GroupedStructure> = {
      FIXED: { label: "Despesas Fixas", total: 0, items: {}, icon: Building, colorClass: "text-slate-700 bg-slate-50" },
      VARIABLE: { label: "Despesas Variáveis", total: 0, items: {}, icon: TrendingUp, colorClass: "text-primary bg-primary-light" },
      INVESTMENT: { label: "Investimentos", total: 0, items: {}, icon: Briefcase, colorClass: "text-blue-700 bg-blue-50" },
      FINANCIAL: { label: "Financeiro", total: 0, items: {}, icon: DollarSign, colorClass: "text-amber-700 bg-amber-50" }
    };

    transactions.forEach(t => {
      const categoryDef = EXPENSE_CATEGORIES.find(c => c.name === t.category);
      const macro: MacroType = categoryDef?.macroType || 'FIXED';
      if (!structure[macro].items[t.category]) structure[macro].items[t.category] = [];
      structure[macro].items[t.category].push(t);
      structure[macro].total += t.amount;
    });

    return Object.entries(structure).filter(([_, g]) => g.total > 0);
  }, [transactions]);

  if (transactions.length === 0) return <div className="p-12 text-center text-gray-400">Nenhum lançamento encontrado.</div>;

  return (
    <div className="space-y-6">
      {groupedData.map(([key, group]) => {
          const Icon = group.icon;
          return (
            <div key={key} className="bg-white rounded-xl border border-gray-100 shadow-soft overflow-hidden">
                <div className={`px-6 py-4 flex justify-between items-center ${group.colorClass}`}>
                    <h2 className="text-sm font-bold flex items-center gap-2"><Icon className="w-4 h-4" /> {group.label}</h2>
                    <span className="text-lg font-black">{formatCurrency(group.total)}</span>
                </div>
                <div className="p-4 space-y-6">
                    {(Object.entries(group.items) as [string, Transaction[]][]).map(([sub, items]) => (
                        <div key={sub}>
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 ml-2 border-l-2 border-gray-200 pl-2">{sub}</h3>
                            <div className="space-y-2">
                                {items.map(item => (
                                    <div 
                                        key={item.id} 
                                        onClick={() => onRowClick?.(item)}
                                        className="flex items-center justify-between p-3 rounded-lg bg-gray-50/50 hover:bg-white border border-transparent hover:border-gray-200 transition-all group cursor-pointer"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="text-center w-10">
                                                <span className="block text-sm font-bold text-gray-800 leading-none">{new Date(item.dateDue).getUTCDate()}</span>
                                                <span className="text-[9px] text-gray-400 uppercase">{new Date(item.dateDue).toLocaleString('pt-BR', {month: 'short'})}</span>
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-gray-800">{item.description}</p>
                                                <div className="flex gap-2 mt-0.5">
                                                    {item.paymentCondition === 'RECURRING' && (
                                                        <span className="inline-flex items-center gap-1 text-[9px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded ring-1 ring-blue-100">
                                                            <Repeat className="w-2.5 h-2.5" /> RECORRENTE
                                                        </span>
                                                    )}
                                                    {item.paymentCondition === 'INSTALLMENT' && (
                                                        <span className="inline-flex items-center gap-1 text-[9px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded ring-1 ring-indigo-100">
                                                            <CalendarClock className="w-2.5 h-2.5" /> PARCELA {item.installmentNumber}/{item.totalInstallments}
                                                        </span>
                                                    )}
                                                    <span className="text-[9px] text-gray-400 uppercase font-medium">{item.provider}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="font-bold text-sm text-gray-800">{formatCurrency(item.amount)}</span>
                                            <div className="flex gap-1">
                                                {item.status !== 'PAGO' && (
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); onMarkAsPaid?.(item); }} 
                                                        className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded shadow-sm border border-emerald-100 transition-colors" 
                                                        title="Marcar como Pago"
                                                    >
                                                        {payingId === item.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
                                                    </button>
                                                )}
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); onDelete?.(item); }} 
                                                    className="p-1.5 text-gray-300 hover:text-rose-500 rounded opacity-0 group-hover:opacity-100 transition-all"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
          );
      })}
    </div>
  );
};
