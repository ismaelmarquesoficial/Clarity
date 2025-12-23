
import React, { useState, useEffect, useMemo } from 'react';
import { Card } from '../../ui/Card';
import { formatCurrency } from '../../../lib/utils/formatCurrency';
import { FileText, TrendingUp, DollarSign, Loader2, Calendar, Filter } from 'lucide-react';
import { Transaction, DREItem, MacroType, DreType, DfcClass } from '../../../types';
import { useAuth } from '../../../context/AuthContext';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../../lib/firebase/client';
import { EXPENSE_CATEGORIES } from '../../../constants';

export const FinancialReports = () => {
  const { userData } = useAuth();
  const [reportType, setReportType] = useState<'DRE' | 'DFC'>('DRE');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filtro de Mês/Ano (Default para o mês atual)
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // Buscar transações reais
  useEffect(() => {
    const fetchTransactions = async () => {
        if (!userData?.tenantId) return;
        setLoading(true);
        try {
            // Buscamos todas para poder filtrar em memória com flexibilidade
            // Em produção, idealmente filtrar por intervalo de data no Firestore
            const q = query(collection(db, "transactions"), where("tenantId", "==", userData.tenantId));
            const snapshot = await getDocs(q);
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
            setTransactions(data);
        } catch (error) {
            console.error("Erro ao carregar dados para relatórios:", error);
        } finally {
            setLoading(false);
        }
    };
    fetchTransactions();
  }, [userData]);

  // Filtrar transações pelo período selecionado
  const filteredTransactions = useMemo(() => {
      return transactions.filter(t => {
          // Para DRE usamos data de COMPETÊNCIA (Accrual)
          // Para DFC usamos data de PAGAMENTO/VENCIMENTO (Cash)
          const dateStr = reportType === 'DRE' ? t.dateAccrual : (t.datePayment || t.dateDue);
          const date = new Date(dateStr);
          return date.getMonth() === selectedMonth && date.getFullYear() === selectedYear;
      });
  }, [transactions, selectedMonth, selectedYear, reportType]);

  // --- LÓGICA DE CÁLCULO DO DRE ---
  const dreData = useMemo(() => {
      const items: DREItem[] = [];
      
      // 1. Receita Bruta (Entradas classificadas como Vendas)
      const grossRevenue = filteredTransactions
        .filter(t => t.type === 'INCOME')
        .reduce((sum, t) => sum + t.amount, 0);

      items.push({ label: 'Receita Bruta de Vendas', value: grossRevenue, type: 'CREDIT', level: 1 });

      // 2. Deduções (Impostos, Taxas, Comissões)
      // Buscamos despesas marcadas como 'DEDUCTION' ou 'SALES_DEDUCTION'
      const deductions = filteredTransactions
        .filter(t => t.type === 'EXPENSE' && (t.dreType === 'DEDUCTION' || t.dreClass === 'SALES_DEDUCTION'))
        .reduce((sum, t) => sum + t.amount, 0);

      items.push({ label: '(-) Deduções e Impostos', value: deductions, type: 'DEBIT', level: 1 });

      // 3. Receita Líquida
      const netRevenue = grossRevenue - deductions;
      items.push({ label: '(=) Receita Líquida', value: netRevenue, type: 'RESULT', level: 1 });

      // 4. CMV (Custo Variável de Mercadoria)
      const cmv = filteredTransactions
        .filter(t => t.type === 'EXPENSE' && (t.dreType === 'VARIABLE' || t.dreClass === 'VARIABLE_COST'))
        .reduce((sum, t) => sum + t.amount, 0);
      
      items.push({ label: '(-) Custos Variáveis (CMV)', value: cmv, type: 'DEBIT', level: 1 });

      // 5. Lucro Bruto
      const grossProfit = netRevenue - cmv;
      items.push({ label: '(=) Lucro Bruto', value: grossProfit, type: 'RESULT', level: 1 });

      // 6. Despesas Operacionais (Fixas)
      const operatingExpenses = filteredTransactions
        .filter(t => t.type === 'EXPENSE' && (t.dreType === 'FIXED' || t.dreClass === 'FIXED_EXPENSE'))
        .reduce((sum, t) => sum + t.amount, 0);

      items.push({ label: '(-) Despesas Operacionais', value: operatingExpenses, type: 'DEBIT', level: 1 });

      // Detalhamento Opcional das Despesas Operacionais (Top 3 Grupos)
      // Aqui poderíamos agrupar por subcategorias para detalhar

      // 7. EBITDA (Resultado Operacional)
      const ebitda = grossProfit - operatingExpenses;
      items.push({ label: '(=) Resultado Operacional (EBITDA)', value: ebitda, type: 'RESULT', level: 1 });

      // 8. Resultado Financeiro (Juros Pagos)
      // CUIDADO: No constants.ts, Juros são marcados como 'FINANCIAL' macroType, mas as vezes 'FIXED' dreType.
      // Vamos buscar especificamente categorias financeiras que afetam lucro
      const financialExpenses = filteredTransactions
         .filter(t => {
             // Busca a definição da categoria original
             const def = EXPENSE_CATEGORIES.find(c => c.name === t.category);
             return t.type === 'EXPENSE' && def?.macroType === 'FINANCIAL' && def?.dreType !== 'INVESTMENT';
         })
         .reduce((sum, t) => sum + t.amount, 0);
         
      if (financialExpenses > 0) {
          items.push({ label: '(-) Despesas Financeiras (Juros)', value: financialExpenses, type: 'DEBIT', level: 1 });
      }

      // 9. Lucro Líquido
      const netProfit = ebitda - financialExpenses;
      items.push({ label: '(=) Lucro Líquido do Exercício', value: netProfit, type: 'RESULT', level: 1 });

      return items;
  }, [filteredTransactions]);

  // --- LÓGICA DE CÁLCULO DO DFC ---
  const dfcData = useMemo(() => {
      const items: DREItem[] = [];

      // 1. Operacional
      items.push({ label: 'ATIVIDADES OPERACIONAIS', value: 0, type: 'RESULT', level: 1 });
      
      const operationalInflow = filteredTransactions
        .filter(t => t.type === 'INCOME' && (t.status === 'PAGO'))
        .reduce((sum, t) => sum + t.amount, 0);
      items.push({ label: '(+) Recebimento de Vendas', value: operationalInflow, type: 'CREDIT', level: 2 });

      const operationalOutflow = filteredTransactions
        .filter(t => t.type === 'EXPENSE' && t.status === 'PAGO' && t.dfcClass === 'OPERATIONAL_OUTFLOW')
        .reduce((sum, t) => sum + t.amount, 0);
      items.push({ label: '(-) Pagamentos Operacionais', value: operationalOutflow, type: 'DEBIT', level: 2 });

      const operatingCashFlow = operationalInflow - operationalOutflow;
      items.push({ label: '(=) Geração de Caixa Operacional', value: operatingCashFlow, type: 'RESULT', level: 1 });

      // 2. Investimentos
      items.push({ label: 'ATIVIDADES DE INVESTIMENTO', value: 0, type: 'RESULT', level: 1 });
      
      const investmentOutflow = filteredTransactions
        .filter(t => t.type === 'EXPENSE' && t.status === 'PAGO' && t.dfcClass === 'INVESTMENT_OUTFLOW')
        .reduce((sum, t) => sum + t.amount, 0);
      items.push({ label: '(-) Compras de Ativo/Reformas', value: investmentOutflow, type: 'DEBIT', level: 2 });
      
      const investmentCashFlow = -investmentOutflow;
      items.push({ label: '(=) Consumo de Investimentos', value: investmentCashFlow, type: 'RESULT', level: 1 });

      // 3. Financiamento
      items.push({ label: 'ATIVIDADES DE FINANCIAMENTO', value: 0, type: 'RESULT', level: 1 });

      const financingOutflow = filteredTransactions
        .filter(t => t.type === 'EXPENSE' && t.status === 'PAGO' && t.dfcClass === 'FINANCING_OUTFLOW')
        .reduce((sum, t) => sum + t.amount, 0);
      items.push({ label: '(-) Pagamento de Dívidas/Lucros', value: financingOutflow, type: 'DEBIT', level: 2 });

      const financingCashFlow = -financingOutflow;
      items.push({ label: '(=) Consumo de Financiamento', value: financingCashFlow, type: 'RESULT', level: 1 });

      // 4. Resumo Final
      const totalVariation = operatingCashFlow + investmentCashFlow + financingCashFlow;
      items.push({ label: 'VARIAÇÃO TOTAL DO CAIXA', value: totalVariation, type: 'RESULT', level: 1 });

      return items;
  }, [filteredTransactions]);

  const currentData = reportType === 'DRE' ? dreData : dfcData;
  const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header e Filtros */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-dark">Relatórios Gerenciais</h2>
            <p className="text-sm text-secondary">Analise a saúde financeira sob diferentes perspectivas.</p>
          </div>
          
          <div className="flex gap-3">
             {/* Seletor de Data Simples */}
             <div className="flex items-center bg-white border border-gray-200 rounded-lg px-3 py-1.5 shadow-sm">
                <Calendar className="w-4 h-4 text-gray-500 mr-2" />
                <select 
                    value={selectedMonth} 
                    onChange={(e) => setSelectedMonth(Number(e.target.value))}
                    className="bg-transparent text-sm font-medium text-gray-700 outline-none cursor-pointer"
                >
                    {monthNames.map((m, i) => (
                        <option key={i} value={i}>{m}</option>
                    ))}
                </select>
                <div className="w-px h-4 bg-gray-200 mx-2"></div>
                <select 
                    value={selectedYear} 
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="bg-transparent text-sm font-medium text-gray-700 outline-none cursor-pointer"
                >
                    {[2023, 2024, 2025].map(y => (
                        <option key={y} value={y}>{y}</option>
                    ))}
                </select>
             </div>

             <div className="flex bg-white p-1 rounded-lg border border-gray-200 shadow-sm">
                <button
                    onClick={() => setReportType('DRE')}
                    className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-all ${
                        reportType === 'DRE' 
                        ? 'bg-primary text-white shadow-sm' 
                        : 'text-gray-500 hover:text-dark hover:bg-gray-50'
                    }`}
                >
                    <FileText className="w-4 h-4" />
                    DRE
                </button>
                <button
                    onClick={() => setReportType('DFC')}
                    className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-all ${
                        reportType === 'DFC' 
                        ? 'bg-blue-600 text-white shadow-sm' 
                        : 'text-gray-500 hover:text-dark hover:bg-gray-50'
                    }`}
                >
                    <DollarSign className="w-4 h-4" />
                    DFC
                </button>
             </div>
          </div>
      </div>

      {loading ? (
           <div className="flex justify-center py-12">
               <Loader2 className="w-8 h-8 animate-spin text-primary" />
           </div>
      ) : (
          <div className="grid grid-cols-1 gap-6">
            {/* Explicação Didática */}
            <div className={`p-4 rounded-lg border ${reportType === 'DRE' ? 'bg-emerald-50 border-emerald-100' : 'bg-blue-50 border-blue-100'}`}>
                <div className="flex gap-3">
                    <div className={`p-2 rounded-full h-fit ${reportType === 'DRE' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'}`}>
                        <TrendingUp className="w-5 h-5" />
                    </div>
                    <div>
                        <h4 className={`font-bold text-sm ${reportType === 'DRE' ? 'text-emerald-800' : 'text-blue-800'}`}>
                            {reportType === 'DRE' ? 'DRE (Competência)' : 'DFC (Caixa)'} - {monthNames[selectedMonth]}/{selectedYear}
                        </h4>
                        <p className={`text-sm mt-1 ${reportType === 'DRE' ? 'text-emerald-700' : 'text-blue-700'}`}>
                            {reportType === 'DRE' 
                                ? 'Demonstração de Resultado. Exibe o lucro econômico com base na data da venda/compra, independente do pagamento.' 
                                : 'Fluxo de Caixa. Exibe a movimentação real de dinheiro (entradas e saídas) no período selecionado.'}
                        </p>
                    </div>
                </div>
            </div>

            <Card title={reportType === 'DRE' ? "Estrutura de Resultado" : "Movimentação de Caixa"}>
                <div className="overflow-hidden rounded-lg border border-gray-100 mt-4">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-secondary">
                            <tr>
                                <th className="py-3 px-4 font-medium">Descrição</th>
                                <th className="py-3 px-4 text-right font-medium">Valor</th>
                                {reportType === 'DRE' && <th className="py-3 px-4 text-right font-medium">%</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {currentData.length === 0 ? (
                                <tr>
                                    <td colSpan={3} className="p-8 text-center text-gray-400">
                                        Nenhuma movimentação registrada para cálculo neste mês.
                                    </td>
                                </tr>
                            ) : (
                                currentData.map((item, idx) => {
                                    const isResult = item.type === 'RESULT';
                                    const isHeader = item.value === 0 && isResult;
                                    const isIndent = item.level > 1;
                                    
                                    // Cálculo de porcentagem apenas para DRE (Vertical Analysis)
                                    let percentStr = '';
                                    if (reportType === 'DRE' && !isHeader) {
                                        const grossRevenue = currentData[0].value;
                                        if (grossRevenue > 0) {
                                            const percent = (item.value / grossRevenue) * 100;
                                            percentStr = Math.abs(percent).toFixed(1) + '%';
                                        } else {
                                            percentStr = '-';
                                        }
                                    }
                                    
                                    return (
                                        <tr key={idx} className={`
                                            ${isHeader ? 'bg-gray-100 font-bold text-gray-800 uppercase tracking-wider' : ''}
                                            ${isResult && !isHeader ? 'bg-gray-50/80 font-bold text-gray-900 border-t border-gray-200' : 'text-gray-600 hover:bg-gray-50/50'}
                                        `}>
                                            <td className={`py-3 px-4 ${isIndent ? 'pl-8' : ''}`}>
                                                {item.label}
                                            </td>
                                            <td className={`py-3 px-4 text-right ${
                                                item.value === 0 && !isHeader ? 'text-gray-300' :
                                                item.type === 'DEBIT' ? 'text-rose-600' : 
                                                isResult && item.value < 0 ? 'text-rose-600' : 
                                                isResult && !isHeader ? 'text-emerald-700' : 'text-emerald-600'
                                            }`}>
                                                {!isHeader && (
                                                    <>
                                                        {item.type === 'DEBIT' && '- '}
                                                        {formatCurrency(Math.abs(item.value))}
                                                    </>
                                                )}
                                            </td>
                                            {reportType === 'DRE' && (
                                                <td className="py-3 px-4 text-right text-xs text-gray-400">
                                                    {!isHeader && percentStr}
                                                </td>
                                            )}
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
          </div>
      )}
    </div>
  );
};
