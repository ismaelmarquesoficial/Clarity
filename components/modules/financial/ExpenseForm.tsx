
import React, { useState, useEffect } from 'react';
import { Modal } from '../../ui/Modal';
import { Input } from '../../ui/Input';
import { Button } from '../../ui/Button';
import { getCurrentDateInput } from '../../../lib/utils/dateHelpers';
import { formatCurrency } from '../../../lib/utils/formatCurrency';
import { DollarSign, FileText, Tag, Calendar, Layers, CheckCircle, CreditCard, Repeat, AlertCircle, PlusCircle, HelpCircle, List, Edit } from 'lucide-react';
import { createExpense, updateTransaction, ExpenseFormData } from '../../../lib/firebase/financial';
import { useAuth } from '../../../context/AuthContext';
import { Loader2 } from 'lucide-react';
import { EXPENSE_CATEGORIES } from '../../../constants';
import { DreType, DreClass, DfcClass, Transaction } from '../../../types';

interface ExpenseFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: Transaction; // Prop opcional para edição
}

// Tipos simplificados para o usuário final escolher no formulário
type CustomCategoryType = 'VARIABLE' | 'FIXED' | 'INVESTMENT' | 'FINANCIAL';

export const ExpenseForm: React.FC<ExpenseFormProps> = ({ isOpen, onClose, onSuccess, initialData }) => {
  const { userData } = useAuth();
  const [loading, setLoading] = useState(false);
  
  const isEditing = !!initialData;

  // Estado para Nova Categoria
  const [isNewCategory, setIsNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryType, setNewCategoryType] = useState<CustomCategoryType>('FIXED');

  // Estado para Novo Fornecedor
  const [isNewProvider, setIsNewProvider] = useState(false);

  // Estado Inicial
  const [formData, setFormData] = useState<ExpenseFormData>({
    tenantId: '',
    description: '',
    provider: '',
    category: '',
    totalValue: 0,
    paymentCondition: 'SINGLE',
    installments: 2,
    isIndefinite: true,
    repeatMonths: 12,
    isVariableValue: false,
    dateAccrual: getCurrentDateInput(),
    firstDueDate: getCurrentDateInput(),
    isPaid: false,
    paymentDate: getCurrentDateInput(),
    amountPaid: 0,
    paymentMethod: ''
  });

  // Effect para popular o formulário quando initialData mudar (Edição)
  useEffect(() => {
    if (initialData) {
        setFormData({
            tenantId: initialData.tenantId || '',
            description: initialData.description,
            provider: initialData.provider || '',
            category: initialData.category,
            totalValue: initialData.amount,
            paymentCondition: initialData.paymentCondition || 'SINGLE',
            installments: initialData.totalInstallments || 2,
            isIndefinite: false, // Em edição simples, não mexemos na regra de recorrência
            repeatMonths: 12,
            isVariableValue: !!initialData.isEstimated,
            // Datas convertidas de ISO para YYYY-MM-DD
            dateAccrual: initialData.dateAccrual.split('T')[0],
            firstDueDate: initialData.dateDue.split('T')[0],
            isPaid: initialData.status === 'PAGO',
            paymentDate: initialData.datePayment ? initialData.datePayment.split('T')[0] : getCurrentDateInput(),
            amountPaid: initialData.amount,
            paymentMethod: initialData.paymentMethod || ''
        });
    } else {
        // Reset para criar novo
        setFormData({
            tenantId: '',
            description: '',
            provider: '',
            category: '',
            totalValue: 0,
            paymentCondition: 'SINGLE',
            installments: 2,
            isIndefinite: true,
            repeatMonths: 12,
            isVariableValue: false,
            dateAccrual: getCurrentDateInput(),
            firstDueDate: getCurrentDateInput(),
            isPaid: false,
            paymentDate: getCurrentDateInput(),
            amountPaid: 0,
            paymentMethod: ''
        });
    }
    setIsNewCategory(false);
    setIsNewProvider(false);
  }, [initialData, isOpen]);

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const val = e.target.value;
      if (val === 'NEW_CUSTOM_CATEGORY') {
          setIsNewCategory(true);
          setFormData(prev => ({ ...prev, category: '' }));
      } else {
          setIsNewCategory(false);
          setFormData(prev => ({ ...prev, category: val }));
      }
  };

  const handleProviderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const val = e.target.value;
      if (val === 'NEW_PROVIDER') {
          setIsNewProvider(true);
          setFormData(prev => ({ ...prev, provider: '' }));
      } else {
          setIsNewProvider(false);
          setFormData(prev => ({ ...prev, provider: val }));
      }
  };

  // Atualiza campo simples
  const handleChange = (field: keyof ExpenseFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const getAccountingMap = (type: CustomCategoryType): { dreType: DreType, dreClass: DreClass, dfcClass: DfcClass } => {
      switch (type) {
          case 'VARIABLE': return { dreType: 'VARIABLE', dreClass: 'VARIABLE_COST', dfcClass: 'OPERATIONAL_OUTFLOW' };
          case 'FIXED': return { dreType: 'FIXED', dreClass: 'FIXED_EXPENSE', dfcClass: 'OPERATIONAL_OUTFLOW' };
          case 'INVESTMENT': return { dreType: 'INVESTMENT', dreClass: 'INVESTMENT', dfcClass: 'INVESTMENT_OUTFLOW' };
          case 'FINANCIAL': return { dreType: 'INVESTMENT', dreClass: 'INVESTMENT', dfcClass: 'FINANCING_OUTFLOW' };
          default: return { dreType: 'FIXED', dreClass: 'FIXED_EXPENSE', dfcClass: 'OPERATIONAL_OUTFLOW' };
      }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userData?.tenantId) return;
    
    if (isNewCategory && !newCategoryName.trim()) {
        alert("Por favor, informe o nome da nova categoria.");
        return;
    }

    setLoading(true);
    try {
        // Dados Base
        const payloadData: ExpenseFormData = {
            ...formData,
            tenantId: userData.tenantId,
            totalValue: Number(formData.totalValue),
            installments: Number(formData.installments),
            repeatMonths: Number(formData.repeatMonths),
            amountPaid: formData.isPaid ? Number(formData.amountPaid || formData.totalValue) : 0,
            category: isNewCategory ? newCategoryName : formData.category
        };

        if (isNewCategory) {
            const map = getAccountingMap(newCategoryType);
            payloadData.customDreType = map.dreType;
            payloadData.customDreClass = map.dreClass;
            payloadData.customDfcClass = map.dfcClass;
        }

        if (isEditing && initialData) {
            // MODO EDIÇÃO
            // Passamos apenas os campos relevantes para o update
            await updateTransaction(initialData.id, payloadData);
        } else {
            // MODO CRIAÇÃO
            await createExpense(payloadData);
        }
        
        onSuccess();
        
    } catch (error) {
        console.error("Erro ao salvar despesa:", error);
        alert("Erro ao salvar. Verifique os dados.");
    } finally {
        setLoading(false);
    }
  };

  // Cálculo visual da parcela
  const installmentValue = formData.totalValue && formData.installments 
    ? formData.totalValue / formData.installments 
    : 0;

  // --- AGRUPAMENTO DINÂMICO DE CATEGORIAS POR SUBCATEGORIA ---
  // Extraímos todas as subcategorias únicas para criar os <optgroup>
  const uniqueSubcategories = Array.from(new Set(EXPENSE_CATEGORIES.map(c => c.subcategory)));
  
  // Ordena para que apareça 1.1, 1.2, 2.1...
  uniqueSubcategories.sort();

  return (
    <Modal 
        isOpen={isOpen} 
        onClose={onClose} 
        title={isEditing ? "Editar Lançamento" : "Nova Saída / Despesa"} 
        maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        
        {isEditing && (
             <div className="bg-amber-50 border border-amber-100 p-3 rounded-lg text-xs text-amber-800 flex items-center gap-2 mb-4">
                 <AlertCircle className="w-4 h-4" />
                 <span>Você está editando apenas este lançamento específico. Outras parcelas não serão afetadas.</span>
             </div>
        )}

        {/* GRUPO A: IDENTIFICAÇÃO */}
        <div className="space-y-4">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4" /> Identificação
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="w-full">
                    <label className="block text-sm font-medium text-secondary mb-1.5">Fornecedor / Beneficiário</label>
                    
                    {!isNewProvider ? (
                        <select 
                            className="w-full bg-[#F0F4F8] text-dark text-sm rounded-lg border-none focus:ring-2 focus:ring-primary/20 transition-all px-4 py-2.5 outline-none cursor-pointer"
                            value={formData.provider}
                            onChange={handleProviderChange}
                            required
                        >
                            <option value="">Selecione...</option>
                            <option value="Hoya Brasil">Hoya Brasil</option>
                            <option value="Essilor">Essilor</option>
                            <option value="Luxottica">Luxottica</option>
                            <option value="Imobiliária Central">Imobiliária Central</option>
                            <option value="Enel">Enel (Energia)</option>
                            <option value="Vivo Empresas">Vivo Empresas</option>
                            <option value="Banco">Banco (Empréstimos)</option>
                            <option value="Sócios">Sócios (Distribuição)</option>
                            <option value="NEW_PROVIDER" className="font-bold text-primary bg-blue-50">+ Outros / Novo</option>
                        </select>
                    ) : (
                        <div className="flex gap-2">
                             <Input 
                                placeholder="Digite o nome do fornecedor..."
                                value={formData.provider}
                                onChange={e => handleChange('provider', e.target.value)}
                                autoFocus
                                required
                             />
                             <button 
                                type="button"
                                onClick={() => { setIsNewProvider(false); handleChange('provider', ''); }}
                                className="p-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors"
                                title="Voltar para lista"
                             >
                                <List className="w-5 h-5" />
                             </button>
                        </div>
                    )}
                </div>
                
                <div className="w-full">
                    <label className="block text-sm font-medium text-secondary mb-1.5">Classificação (DRE/DFC)</label>
                    <div className="relative">
                        <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
                        <select 
                            className="w-full bg-[#F0F4F8] text-dark text-sm rounded-lg border-none focus:ring-2 focus:ring-primary/20 transition-all pl-9 pr-4 py-2.5 outline-none cursor-pointer"
                            value={isNewCategory ? 'NEW_CUSTOM_CATEGORY' : formData.category}
                            onChange={handleCategoryChange}
                            required
                        >
                            <option value="">Selecione...</option>
                            
                            {/* Renderização Dinâmica dos Grupos Hierárquicos */}
                            {uniqueSubcategories.map(subcategory => (
                                <optgroup key={subcategory} label={subcategory}>
                                    {EXPENSE_CATEGORIES
                                        .filter(c => c.subcategory === subcategory)
                                        .map(c => (
                                            <option key={c.id} value={c.name}>{c.name}</option>
                                        ))
                                    }
                                </optgroup>
                            ))}
                            
                            <option value="NEW_CUSTOM_CATEGORY" className="font-bold text-primary bg-blue-50">+ Criar Nova Categoria</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* SEÇÃO DE NOVA CATEGORIA CUSTOMIZADA */}
            {isNewCategory && (
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 animate-in fade-in slide-in-from-top-2">
                    <h5 className="text-sm font-bold text-primary mb-3 flex items-center gap-2">
                        <PlusCircle className="w-4 h-4" /> Definindo Nova Categoria
                    </h5>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-primary mb-1">Nome da Categoria</label>
                            <Input
                                placeholder="Ex: Manutenção Predial"
                                value={newCategoryName}
                                onChange={e => setNewCategoryName(e.target.value)}
                                autoFocus
                                className="bg-white border-primary/20 focus:ring-primary/30"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-primary mb-1 flex items-center gap-1">
                                Tipo de Despesa 
                                <span title="Define onde aparece no DRE e DFC">
                                    <HelpCircle className="w-3 h-3 text-primary/50" />
                                </span>
                            </label>
                            <select 
                                className="w-full bg-white border border-primary/20 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-primary/30 outline-none cursor-pointer"
                                value={newCategoryType}
                                onChange={e => setNewCategoryType(e.target.value as CustomCategoryType)}
                            >
                                <option value="FIXED">Despesa Fixa (Operacional)</option>
                                <option value="VARIABLE">Custo Variável (Vendas)</option>
                                <option value="INVESTMENT">Investimento (Máquinas/Obras)</option>
                                <option value="FINANCIAL">Financeiro (Empréstimo/Lucro)</option>
                            </select>
                        </div>
                    </div>
                </div>
            )}

            <Input 
                label="Descrição do Lançamento"
                placeholder="Ex: Compra de Armações ou Pagamento Parcela Empréstimo"
                value={formData.description}
                onChange={e => handleChange('description', e.target.value)}
                required
            />
        </div>

        <div className="h-px bg-gray-100 my-2" />

        {/* GRUPO B: VALORES E CONDIÇÃO */}
        <div className="space-y-4">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                <DollarSign className="w-4 h-4" /> Valores e Condição
            </h4>
            
            <div className="flex flex-col md:flex-row gap-4 md:gap-6">
                <div className="w-full md:w-1/3">
                    <Input 
                        label="Valor Total"
                        type="number"
                        placeholder="0,00"
                        icon={DollarSign}
                        step="0.01"
                        value={formData.totalValue}
                        onChange={e => handleChange('totalValue', e.target.value)}
                        className="font-bold text-lg"
                        required
                    />
                </div>
                
                {/* Se estiver editando, bloqueamos a mudança da condição para evitar quebra de lógica complexa */}
                {!isEditing && (
                    <div className="w-full md:w-2/3">
                        <label className="block text-sm font-medium text-secondary mb-2">Condição de Pagamento</label>
                        <div className="grid grid-cols-3 gap-2">
                            {[
                                { id: 'SINGLE', label: 'À Vista', icon: CheckCircle },
                                { id: 'INSTALLMENT', label: 'Parcelado', icon: Layers },
                                { id: 'RECURRING', label: 'Recorrente', icon: Repeat },
                            ].map((type) => {
                                const Icon = type.icon;
                                const isSelected = formData.paymentCondition === type.id;
                                return (
                                    <button
                                        key={type.id}
                                        type="button"
                                        onClick={() => handleChange('paymentCondition', type.id)}
                                        className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all ${
                                            isSelected 
                                            ? 'bg-primary/10 border-primary text-primary' 
                                            : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                                        }`}
                                    >
                                        <Icon className="w-4 h-4 mb-1" />
                                        <span className="text-[10px] sm:text-xs font-medium">{type.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* Condicionais (Só exibe se NÃO estiver editando, ou exibe apenas informativo) */}
            {!isEditing && formData.paymentCondition === 'INSTALLMENT' && (
                <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100 transition-all duration-300">
                    <div className="flex items-center gap-4">
                        <div className="w-32">
                            <label className="text-xs font-bold text-blue-800">Nº Parcelas</label>
                            <input 
                                type="number" 
                                min="2" max="60"
                                value={formData.installments}
                                onChange={e => handleChange('installments', e.target.value)}
                                className="w-full mt-1 px-3 py-1.5 rounded border border-blue-200 text-sm focus:outline-none focus:border-blue-500"
                            />
                        </div>
                        <div className="flex-1 text-sm text-blue-700">
                            <p>Serão criados <strong>{formData.installments}</strong> lançamentos.</p>
                            <p className="text-xs opacity-80">Valor aprox. da parcela: <strong>{formatCurrency(installmentValue)}</strong></p>
                        </div>
                    </div>
                </div>
            )}

            {!isEditing && formData.paymentCondition === 'RECURRING' && (
                <div className="bg-purple-50/50 p-4 rounded-lg border border-purple-100 transition-all duration-300 space-y-3">
                    <div className="flex items-center gap-2">
                         <input 
                            type="checkbox" 
                            id="isIndefinite"
                            checked={formData.isIndefinite}
                            onChange={e => handleChange('isIndefinite', e.target.checked)}
                            className="rounded text-purple-600 focus:ring-purple-500"
                         />
                         <label htmlFor="isIndefinite" className="text-sm text-purple-900 cursor-pointer select-none">Prazo Indeterminado (Previsão de 12 meses)</label>
                    </div>
                    
                    {!formData.isIndefinite && (
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-purple-900">Repetir por</span>
                            <input 
                                type="number" 
                                min="2" max="24"
                                value={formData.repeatMonths}
                                onChange={e => handleChange('repeatMonths', e.target.value)}
                                className="w-20 px-2 py-1 rounded border border-purple-200 text-sm"
                            />
                            <span className="text-sm text-purple-900">meses</span>
                        </div>
                    )}

                    <div className="pt-2 border-t border-purple-200/50">
                        <label className="text-sm font-medium text-purple-900 block mb-2">Tipo de Valor</label>
                        <div className="flex gap-4">
                            <label className="flex items-center gap-2 text-sm text-purple-800 cursor-pointer">
                                <input 
                                    type="radio" 
                                    name="varVal"
                                    checked={!formData.isVariableValue}
                                    onChange={() => handleChange('isVariableValue', false)}
                                />
                                Fixo (ex: Aluguel)
                            </label>
                            <label className="flex items-center gap-2 text-sm text-purple-800 cursor-pointer">
                                <input 
                                    type="radio" 
                                    name="varVal"
                                    checked={formData.isVariableValue}
                                    onChange={() => handleChange('isVariableValue', true)}
                                />
                                Variável (ex: Luz)
                            </label>
                        </div>
                    </div>
                </div>
            )}
        </div>

        <div className="h-px bg-gray-100 my-2" />

        {/* GRUPO C: DATAS */}
        <div className="space-y-4">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Datas
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input 
                    label="Data da Nota (Competência)"
                    type="date"
                    value={formData.dateAccrual}
                    onChange={e => handleChange('dateAccrual', e.target.value)}
                    required
                />
                <Input 
                    label="Data de Vencimento"
                    type="date"
                    value={formData.firstDueDate}
                    onChange={e => handleChange('firstDueDate', e.target.value)}
                    required
                />
            </div>
        </div>

        {/* GRUPO D: STATUS INICIAL */}
        <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
            <div className="flex items-center justify-between mb-4">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                    <div className={`w-10 h-6 rounded-full p-1 transition-colors ${formData.isPaid ? 'bg-emerald-500' : 'bg-gray-300'}`}>
                        <div className={`bg-white w-4 h-4 rounded-full shadow-sm transition-transform ${formData.isPaid ? 'translate-x-4' : 'translate-x-0'}`} />
                    </div>
                    <span className="text-sm font-medium text-dark">
                        {formData.isPaid ? 'Pago' : 'Pendente (Aberto)'}
                    </span>
                    <input 
                        type="checkbox" 
                        className="hidden"
                        checked={formData.isPaid}
                        onChange={e => handleChange('isPaid', e.target.checked)}
                    />
                </label>
            </div>

            {formData.isPaid && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 transition-all duration-300">
                    <Input 
                        label="Data do Pagamento"
                        type="date"
                        value={formData.paymentDate}
                        onChange={e => handleChange('paymentDate', e.target.value)}
                    />
                    <div>
                         <label className="block text-sm font-medium text-secondary mb-1.5">Meio de Pagamento</label>
                         <select 
                             className="w-full bg-white text-dark text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 transition-all px-4 py-2.5 outline-none"
                             value={formData.paymentMethod}
                             onChange={e => handleChange('paymentMethod', e.target.value)}
                         >
                             <option value="">Selecione...</option>
                             <option value="Boleto">Boleto</option>
                             <option value="Pix">Pix</option>
                             <option value="Transferência">Transferência</option>
                             <option value="Cartão Crédito">Cartão de Crédito</option>
                             <option value="Dinheiro">Dinheiro</option>
                         </select>
                    </div>
                </div>
            )}
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? (
                <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Salvando...
                </>
            ) : (
                isEditing ? 'Atualizar Lançamento' : 'Registrar Saída'
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
