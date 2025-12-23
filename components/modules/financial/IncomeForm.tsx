
import React, { useState, useMemo } from 'react';
import { Modal } from '../../ui/Modal';
import { Input } from '../../ui/Input';
import { Button } from '../../ui/Button';
import { Badge } from '../../ui/Badge';
import { formatCurrency } from '../../../lib/utils/formatCurrency';
import { getCurrentDateInput } from '../../../lib/utils/dateHelpers';
import { 
    DollarSign, User, Calendar, CreditCard, Layers, 
    ChevronRight, AlertCircle, Info, Calculator, Trash2, 
    ArrowRightCircle, CheckCircle2, ShieldCheck, Wallet,
    Loader2, Tag, Plus, Minus, ShoppingBag, Package, ArrowDownCircle,
    Percent, TrendingUp, Phone, Mail
} from 'lucide-react';
import { createIncome, SaleItem } from '../../../lib/firebase/financial';
import { useAuth } from '../../../context/AuthContext';

interface IncomeFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

type PaymentMethod = 'DINHEIRO' | 'PIX' | 'DEBITO' | 'CREDITO' | 'FINANCEIRA' | 'CREDIARIO';

interface InstallmentPreview {
    number: number;
    label: string;
    dateDue: string;
    grossValue: number;
    netValue: number;
    isEntry?: boolean;
}

// Função de utilidade interna para evitar transbordos de data
const addMonthsToDate = (dateStr: string, months: number): string => {
    const d = new Date(dateStr + 'T12:00:00');
    const day = d.getDate();
    d.setMonth(d.getMonth() + months);
    if (d.getDate() !== day) {
        d.setDate(0);
    }
    return d.toISOString().split('T')[0];
};

export const IncomeForm: React.FC<IncomeFormProps> = ({ isOpen, onClose, onSuccess }) => {
  const { userData } = useAuth();
  const [loading, setLoading] = useState(false);
  
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [dateSale, setDateSale] = useState(getCurrentDateInput());
  
  const [items, setItems] = useState<SaleItem[]>([]);
  const [tempItemName, setTempItemName] = useState('');
  const [tempItemQty, setTempItemQty] = useState<number>(1);
  const [tempItemPrice, setTempItemPrice] = useState<number>(0);
  const [tempItemDiscount, setTempItemDiscount] = useState<number>(0);

  const [downPayment, setDownPayment] = useState<number>(0); 
  const [interestPercent, setInterestPercent] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CREDITO');
  const [installments, setInstallments] = useState(1);
  const [customFee, setCustomFee] = useState<number | null>(null);

  const subtotal = useMemo(() => items.reduce((acc, curr) => acc + (curr.qty * curr.price), 0), [items]);
  const totalItemDiscounts = useMemo(() => items.reduce((acc, curr) => acc + curr.discount, 0), [items]);
  const baseValueAfterDiscount = useMemo(() => Math.max(0, subtotal - totalItemDiscounts), [subtotal, totalItemDiscounts]);

  const defaultFees: Record<PaymentMethod, number> = {
    DINHEIRO: 0,
    PIX: 0.99,
    DEBITO: 1.50,
    CREDITO: installments > 6 ? 12.00 : installments > 1 ? 8.00 : 3.50,
    FINANCEIRA: 10.00,
    CREDIARIO: 0
  };

  const currentFee = customFee !== null ? customFee : defaultFees[paymentMethod];

  const addItem = () => {
      if (!tempItemName.trim() || tempItemQty <= 0 || tempItemPrice <= 0) return;
      setItems([...items, { 
          name: tempItemName.trim(), 
          qty: Number(tempItemQty), 
          price: Number(tempItemPrice),
          discount: Number(tempItemDiscount) 
      }]);
      setTempItemName('');
      setTempItemQty(1);
      setTempItemPrice(0);
      setTempItemDiscount(0);
  };

  const removeItem = (index: number) => {
      setItems(items.filter((_, i) => i !== index));
  };

  const previews = useMemo((): InstallmentPreview[] => {
    if (subtotal <= 0) return [];
    const list: InstallmentPreview[] = [];
    
    if (downPayment > 0) {
        list.push({
            number: 0,
            label: 'Entrada Recebida',
            dateDue: dateSale,
            grossValue: Number(downPayment),
            netValue: Number(downPayment),
            isEntry: true
        });
    }

    const amountToFinance = Math.max(0, baseValueAfterDiscount - downPayment);
    
    if (amountToFinance > 0) {
        const totalFinancedWithInterest = amountToFinance * (1 + (Number(interestPercent) / 100));
        const valPerInstallment = totalFinancedWithInterest / installments;
        const feeDecimal = currentFee / 100;

        for (let i = 0; i < installments; i++) {
            const monthsToAdd = downPayment > 0 ? i + 1 : i; 
            const dateDueStr = addMonthsToDate(dateSale, monthsToAdd);

            list.push({
                number: i + 1,
                label: `Parcela ${i + 1}/${installments}`,
                dateDue: dateDueStr,
                grossValue: valPerInstallment,
                netValue: valPerInstallment * (1 - feeDecimal)
            });
        }
    }
    return list;
  }, [baseValueAfterDiscount, downPayment, interestPercent, installments, currentFee, dateSale, subtotal]);

  const totalNet = previews.reduce((acc, curr) => acc + curr.netValue, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userData?.tenantId || items.length === 0) return;

    setLoading(true);
    try {
        const sanitizedItems = items.map(i => ({
            name: i.name || "Item",
            qty: Number(i.qty) || 1,
            price: Number(i.price) || 0,
            discount: Number(i.discount) || 0
        }));

        await createIncome({
            tenantId: userData.tenantId,
            clientName: clientName || "Cliente Final",
            clientPhone: clientPhone || "",
            clientEmail: clientEmail || "",
            items: sanitizedItems,
            totalGross: Number(subtotal),
            discount: Number(totalItemDiscounts),
            interestPercent: Number(interestPercent),
            dateSale,
            paymentMethod,
            feePercent: Number(currentFee),
            installments: previews.map(p => ({
                number: p.number,
                dateDue: p.dateDue,
                grossValue: Number(p.grossValue.toFixed(2)),
                netValue: Number(p.netValue.toFixed(2))
            }))
        });
        onSuccess();
        resetForm();
    } catch (error: any) {
        console.error("Erro Firebase PDV:", error);
        alert(`Não foi possível salvar: ${error.message || "Verifique sua conexão."}`);
    } finally {
        setLoading(false);
    }
  };

  const resetForm = () => {
      setClientName('');
      setClientPhone('');
      setClientEmail('');
      setItems([]);
      setInstallments(1);
      setDownPayment(0);
      setInterestPercent(0);
      setCustomFee(null);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Frente de Caixa (PDV) Profissional" maxWidth="7xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                         <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs">01</div>
                         <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Identificação do Cliente</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                        <div className="md:col-span-5">
                            <Input label="Nome do Comprador" placeholder="Nome Completo" icon={User} value={clientName} onChange={e => setClientName(e.target.value)} required />
                        </div>
                        <div className="md:col-span-4">
                            <Input label="WhatsApp / Celular" placeholder="(00) 00000-0000" icon={Phone} value={clientPhone} onChange={e => setClientPhone(e.target.value)} />
                        </div>
                        <div className="md:col-span-3">
                            <Input label="Data da Operação" type="date" icon={Calendar} value={dateSale} onChange={e => setDateSale(e.target.value)} required />
                        </div>
                    </div>
                </div>

                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/60 space-y-6">
                    <h4 className="text-[11px] font-black text-emerald-700 uppercase tracking-widest flex items-center gap-2">
                        <ShoppingBag className="w-4 h-4" /> Carrinho de Compras
                    </h4>
                    
                    <div className="grid grid-cols-12 gap-3 items-end bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                        <div className="col-span-12 xl:col-span-5">
                            <Input label="Produto / Serviço" placeholder="Ex: Armação RayBan" value={tempItemName} onChange={e => setTempItemName(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addItem())} />
                        </div>
                        <div className="col-span-4 xl:col-span-1">
                            <Input label="Qtd" type="number" value={tempItemQty || ''} onChange={e => setTempItemQty(Number(e.target.value))} />
                        </div>
                        <div className="col-span-4 xl:col-span-2">
                            <Input label="Preço Unit." type="number" step="0.01" value={tempItemPrice || ''} onChange={e => setTempItemPrice(Number(e.target.value))} />
                        </div>
                        <div className="col-span-4 xl:col-span-3">
                            <Input label="Desconto (R$)" type="number" step="0.01" icon={Tag} value={tempItemDiscount || ''} onChange={e => setTempItemDiscount(Number(e.target.value))} className="text-rose-600 font-bold" />
                        </div>
                        <div className="col-span-12 xl:col-span-1">
                            <button type="button" onClick={addItem} className="w-full bg-emerald-600 text-white h-[42px] rounded-xl hover:bg-emerald-700 shadow-sm flex items-center justify-center transition-all"><Plus className="w-6 h-6" /></button>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm h-64 overflow-y-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 text-slate-500 font-bold uppercase sticky top-0 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4">Item</th>
                                    <th className="px-6 py-4 text-center">Qtd</th>
                                    <th className="px-6 py-4 text-right">Unitário</th>
                                    <th className="px-6 py-4 text-right">Desc.</th>
                                    <th className="px-6 py-4 text-right">Subtotal</th>
                                    <th className="px-6 py-4 text-center"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {items.map((item, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 font-bold text-slate-700">{item.name}</td>
                                        <td className="px-6 py-4 text-center">{item.qty}</td>
                                        <td className="px-6 py-4 text-right">{formatCurrency(item.price)}</td>
                                        <td className="px-6 py-4 text-right text-rose-500 font-bold">-{formatCurrency(item.discount)}</td>
                                        <td className="px-6 py-4 text-right font-black text-slate-800">{formatCurrency((item.qty * item.price) - item.discount)}</td>
                                        <td className="px-6 py-4 text-center"><button type="button" onClick={() => removeItem(idx)} className="text-slate-300 hover:text-rose-500 transition-colors"><Trash2 className="w-4 h-4" /></button></td>
                                    </tr>
                                ))}
                                {items.length === 0 && (
                                    <tr><td colSpan={6} className="py-24 text-center text-slate-400 italic">Carrinho vazio. Adicione itens acima.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
                    <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <CreditCard className="w-4 h-4" /> Forma de Pagamento
                    </h4>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="grid grid-cols-3 gap-3">
                            {(['DINHEIRO', 'PIX', 'DEBITO', 'CREDITO', 'FINANCEIRA', 'CREDIARIO'] as PaymentMethod[]).map(method => (
                                <button
                                    key={method}
                                    type="button"
                                    onClick={() => {
                                        setPaymentMethod(method);
                                        if (method !== 'CREDITO' && method !== 'CREDIARIO' && method !== 'FINANCEIRA') {
                                            setInstallments(1);
                                            setInterestPercent(0);
                                        }
                                    }}
                                    className={`p-4 rounded-2xl border text-[10px] font-black transition-all flex flex-col items-center gap-2 ${
                                        paymentMethod === method 
                                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg scale-[1.02]' 
                                        : 'bg-slate-50 border-slate-100 text-slate-500 hover:bg-white hover:border-slate-300'
                                    }`}
                                >
                                    <span className="uppercase">{method}</span>
                                </button>
                            ))}
                        </div>

                        <div className="bg-slate-50/80 p-6 rounded-2xl border border-slate-200 flex flex-col justify-center gap-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1.5">
                                        <ArrowDownCircle className="w-3 h-3" /> Entrada (Ato)
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-black text-emerald-600">R$</span>
                                        <input 
                                            type="number"
                                            step="0.01"
                                            className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm font-black focus:ring-2 focus:ring-emerald-500/20 outline-none text-emerald-700"
                                            value={downPayment || ''} 
                                            onChange={e => setDownPayment(Math.max(0, Number(e.target.value)))} 
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1.5">
                                        <Layers className="w-3 h-3" /> Parcelas
                                    </label>
                                    <div className={`flex items-center bg-white border border-slate-200 rounded-xl overflow-hidden ${paymentMethod !== 'CREDITO' && paymentMethod !== 'CREDIARIO' && paymentMethod !== 'FINANCEIRA' ? 'opacity-50 grayscale' : ''}`}>
                                        <button type="button" disabled={installments <= 1} onClick={() => setInstallments(prev => Math.max(1, prev - 1))} className="p-3 hover:bg-slate-50 text-slate-400 hover:text-emerald-600 transition-colors"><Minus className="w-4 h-4" /></button>
                                        <input type="number" min="1" max="60" disabled={paymentMethod !== 'CREDITO' && paymentMethod !== 'CREDIARIO' && paymentMethod !== 'FINANCEIRA'} className="w-full bg-transparent text-center text-sm font-black outline-none appearance-none" value={installments} onChange={e => setInstallments(Math.max(1, Number(e.target.value)))} />
                                        <button type="button" disabled={installments >= 60} onClick={() => setInstallments(prev => Math.min(60, prev + 1))} className="p-3 hover:bg-slate-50 text-slate-400 hover:text-emerald-600 transition-colors"><Plus className="w-4 h-4" /></button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="lg:col-span-4 space-y-6 sticky top-24">
                <div className="bg-slate-900 rounded-3xl p-8 text-white shadow-2xl flex flex-col min-h-[550px]">
                    <div className="flex items-center justify-between mb-8">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Calculator className="w-4 h-4" /> Planejamento Financeiro</h4>
                        <Badge variant="info" className="bg-emerald-500/20 text-emerald-300 border-none px-3 py-1">Taxa: {currentFee.toFixed(2)}%</Badge>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-3 max-h-[400px] pr-2 scrollbar-hide mb-8">
                        {previews.map((p) => (
                            <div key={p.number} className={`bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center justify-between transition-all ${p.isEntry ? 'border-emerald-500/50 bg-emerald-500/5' : ''}`}>
                                <div className="flex items-center gap-4">
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black ${p.isEntry ? 'bg-emerald-50' : 'bg-white/10'}`}>{p.isEntry ? 'E' : p.number}</div>
                                    <div>
                                        <p className="text-[11px] font-black text-white">{p.label}</p>
                                        <p className="text-[10px] text-slate-500 font-bold">{new Date(p.dateDue + 'T12:00:00').toLocaleDateString('pt-BR')}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className={`text-sm font-black ${p.isEntry ? 'text-emerald-400' : 'text-white'}`}>{formatCurrency(p.netValue)}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-auto pt-8 border-t border-white/10 space-y-3">
                        <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-slate-500 uppercase">Valor dos Itens</span>
                            <span className="font-bold text-slate-200">{formatCurrency(subtotal)}</span>
                        </div>
                        <div className="flex flex-col pt-6 border-t border-dashed border-white/20 gap-2">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Saldo Líquido Previsto</span>
                            <div className="flex items-baseline justify-between">
                                <span className="text-4xl font-black text-emerald-400 tracking-tighter">{formatCurrency(totalNet)}</span>
                                <span className="text-[10px] text-slate-500 font-bold">Pós-Taxas</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div className="flex justify-end gap-4 pt-8 border-t border-slate-100">
            <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>Cancelar</Button>
            <Button type="submit" disabled={loading || items.length === 0} className="bg-emerald-600 hover:bg-emerald-700 text-white min-w-[300px] h-14 font-black shadow-lg">
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <><CheckCircle2 className="w-6 h-6 mr-3" /> Finalizar e Registrar Venda</>}
            </Button>
        </div>
      </form>
    </Modal>
  );
};
