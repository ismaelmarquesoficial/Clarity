
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Modal } from '../../ui/Modal';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { formatCurrency } from '../../../lib/utils/formatCurrency';
import { 
    User, Phone, Mail, ShoppingBag, CreditCard, 
    Calendar, CheckCircle2, Clock, AlertCircle,
    Receipt, Layers, Loader2, History, Check
} from 'lucide-react';
import { Transaction } from '../../../types';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../../lib/firebase/client';
import { markAsPaid } from '../../../lib/firebase/financial';

interface TransactionDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    transaction: Transaction | null;
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({ isOpen, onClose, transaction }) => {
    const [relatedInstallments, setRelatedInstallments] = useState<Transaction[]>([]);
    const [loadingInstallments, setLoadingInstallments] = useState(false);
    const [payingId, setPayingId] = useState<string | null>(null);

    const fetchInstallments = useCallback(async () => {
        if (!transaction?.groupId || !transaction?.tenantId) {
            setRelatedInstallments([]);
            return;
        }
        setLoadingInstallments(true);
        try {
            const q = query(
                collection(db, "transactions"),
                where("tenantId", "==", transaction.tenantId),
                where("groupId", "==", transaction.groupId)
            );
            const snapshot = await getDocs(q);
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
            data.sort((a, b) => (a.installmentNumber || 0) - (b.installmentNumber || 0));
            setRelatedInstallments(data);
        } catch (error) {
            console.error("Erro ao buscar parcelas:", error);
        } finally {
            setLoadingInstallments(false);
        }
    }, [transaction]);

    useEffect(() => {
        if (isOpen && transaction) {
            fetchInstallments();
        }
    }, [isOpen, transaction, fetchInstallments]);

    const handlePayInstallment = async (item: Transaction) => {
        setPayingId(item.id);
        try {
            await markAsPaid(item.id, item.amount);
            await fetchInstallments();
        } catch (error) {
            console.error("Erro ao dar baixa na parcela:", error);
            alert("Não foi possível processar o pagamento. Tente novamente.");
        } finally {
            setPayingId(null);
        }
    };

    const metadata = transaction?.metadata as any;
    const items = metadata?.items || [];
    
    const installmentStats = useMemo(() => {
        if (relatedInstallments.length === 0) return null;
        const total = relatedInstallments.reduce((acc, curr) => acc + curr.amount, 0);
        const paid = relatedInstallments.filter(t => t.status === 'PAGO').reduce((acc, curr) => acc + curr.amount, 0);
        const pending = total - paid;
        return { total, paid, pending };
    }, [relatedInstallments]);

    if (!transaction) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Detalhes do Lançamento" maxWidth="3xl">
            <div className="space-y-8">
                <div className="flex flex-col md:flex-row justify-between gap-4 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Descrição</p>
                        <h4 className="text-lg font-bold text-slate-800">{transaction.description}</h4>
                        <div className="flex items-center gap-2 mt-2">
                            <Badge variant={transaction.status === 'PAGO' ? 'success' : 'warning'}>
                                {transaction.status}
                            </Badge>
                            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                                <Calendar className="w-3 h-3" /> Vence em {new Date(transaction.dateDue).toLocaleDateString('pt-BR')}
                            </span>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Valor do Título</p>
                        <p className="text-3xl font-black text-slate-900">{formatCurrency(transaction.amount)}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="space-y-6">
                        <div className="space-y-4">
                            <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <User className="w-4 h-4" /> Dados do Cliente / Favorecido
                            </h5>
                            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600">
                                        {(metadata?.clientName || transaction.provider || "?")[0].toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-800">{metadata?.clientName || transaction.provider || "Não informado"}</p>
                                        <p className="text-xs text-slate-500">Cadastro de Origem: {transaction.type === 'INCOME' ? 'Cliente' : 'Fornecedor'}</p>
                                    </div>
                                </div>
                                {(metadata?.clientPhone || metadata?.clientEmail) && (
                                    <div className="pt-3 border-t border-slate-100 space-y-2">
                                        {metadata.clientPhone && (
                                            <p className="text-xs text-slate-600 flex items-center gap-2">
                                                <Phone className="w-3.5 h-3.5 text-slate-400" /> {metadata.clientPhone}
                                            </p>
                                        )}
                                        {metadata.clientEmail && (
                                            <p className="text-xs text-slate-600 flex items-center gap-2">
                                                <Mail className="w-3.5 h-3.5 text-slate-400" /> {metadata.clientEmail}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {items.length > 0 && (
                            <div className="space-y-4">
                                <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <ShoppingBag className="w-4 h-4" /> Itens do Carrinho
                                </h5>
                                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                                    <table className="w-full text-xs text-left">
                                        <thead className="bg-slate-50 text-slate-500 font-bold uppercase">
                                            <tr>
                                                <th className="px-4 py-3">Item</th>
                                                <th className="px-4 py-3 text-center">Qtd</th>
                                                <th className="px-4 py-3 text-right">Total</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {items.map((item: any, idx: number) => (
                                                <tr key={idx}>
                                                    <td className="px-4 py-3 font-medium text-slate-700">{item.name}</td>
                                                    <td className="px-4 py-3 text-center">{item.qty}x</td>
                                                    <td className="px-4 py-3 text-right font-bold">{formatCurrency(item.qty * item.price)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-4">
                            <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Receipt className="w-4 h-4" /> Detalhes Financeiros
                            </h5>
                            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase">Meio de Pagamento</p>
                                        <p className="text-sm font-black text-slate-700 flex items-center gap-2 mt-1">
                                            <CreditCard className="w-4 h-4 text-slate-400" /> {transaction.paymentMethod || "Não definido"}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase">Data da Venda</p>
                                        <p className="text-sm font-black text-slate-700 mt-1">
                                            {new Date(transaction.dateAccrual).toLocaleDateString('pt-BR')}
                                        </p>
                                    </div>
                                </div>
                                {transaction.status === 'PAGO' && (
                                    <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-100 flex items-center gap-3">
                                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                        <div>
                                            <p className="text-[10px] font-black text-emerald-700 uppercase">Liquidado em</p>
                                            <p className="text-xs font-bold text-emerald-600">{new Date(transaction.datePayment || '').toLocaleDateString('pt-BR')}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {(transaction.totalInstallments || 0) > 1 && (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                        <Layers className="w-4 h-4" /> Cronograma de Pagamento
                                    </h5>
                                    {loadingInstallments && <Loader2 className="w-3 h-3 animate-spin text-slate-400" />}
                                </div>
                                
                                {installmentStats && (
                                    <div className="grid grid-cols-2 gap-2 mb-2">
                                        <div className="bg-emerald-50 p-2 rounded-lg border border-emerald-100">
                                            <p className="text-[9px] font-black text-emerald-700 uppercase">Total Pago</p>
                                            <p className="text-sm font-black text-emerald-600">{formatCurrency(installmentStats.paid)}</p>
                                        </div>
                                        <div className="bg-amber-50 p-2 rounded-lg border border-amber-100">
                                            <p className="text-[9px] font-black text-amber-700 uppercase">A Receber</p>
                                            <p className="text-sm font-black text-amber-600">{formatCurrency(installmentStats.pending)}</p>
                                        </div>
                                    </div>
                                )}

                                <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden max-h-64 overflow-y-auto">
                                    <div className="divide-y divide-slate-200">
                                        {relatedInstallments.map((inst) => (
                                            <div key={inst.id} className={`p-3 flex items-center justify-between transition-colors ${inst.id === transaction.id ? 'bg-indigo-50/50 border-l-4 border-l-indigo-500' : 'hover:bg-white/50'}`}>
                                                <div className="flex items-center gap-3">
                                                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs ${inst.status === 'PAGO' ? 'bg-emerald-100 text-emerald-700' : 'bg-white border border-slate-300 text-slate-500'}`}>
                                                        {inst.installmentNumber === 0 ? 'E' : inst.installmentNumber}
                                                    </span>
                                                    <div>
                                                        <p className="font-bold text-slate-700 text-xs">{new Date(inst.dateDue).toLocaleDateString('pt-BR')}</p>
                                                        <p className="text-[10px] text-slate-400 font-medium">Parcela {inst.installmentNumber}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <div className="text-right">
                                                        <p className="font-black text-slate-800 text-xs">{formatCurrency(inst.amount)}</p>
                                                        <p className={`text-[9px] font-black uppercase ${inst.status === 'PAGO' ? 'text-emerald-500' : 'text-amber-500'}`}>{inst.status}</p>
                                                    </div>
                                                    {inst.status !== 'PAGO' && (
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); handlePayInstallment(inst); }}
                                                            disabled={payingId === inst.id}
                                                            className="p-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all shadow-sm disabled:opacity-50"
                                                            title="Dar Baixa"
                                                        >
                                                            {/* Fixed: Changed CheckCircle to CheckCircle2 as it is the correct imported icon */}
                                                            {payingId === inst.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <p className="text-[9px] text-slate-400 italic">*Clique no botão verde ao lado da parcela para confirmar o recebimento/pagamento.</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="pt-6 border-t border-slate-100">
                    <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                        <History className="w-4 h-4" /> Log de Atividades
                    </h5>
                    <div className="space-y-3">
                        <div className="flex gap-3 text-xs">
                            <div className="w-1 h-1 rounded-full bg-slate-300 mt-2"></div>
                            <p className="text-slate-500">Lançamento criado no sistema em {new Date(transaction.dateAccrual).toLocaleString('pt-BR')}</p>
                        </div>
                        {transaction.status === 'PAGO' && (
                            <div className="flex gap-3 text-xs">
                                <div className="w-1 h-1 rounded-full bg-emerald-400 mt-2"></div>
                                <p className="text-slate-500">Conciliação bancária confirmada em {new Date(transaction.datePayment || '').toLocaleString('pt-BR')}</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <Button variant="ghost" onClick={onClose}>Fechar Detalhes</Button>
                </div>
            </div>
        </Modal>
    );
};
