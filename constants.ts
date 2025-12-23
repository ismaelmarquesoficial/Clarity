
import { Lead, Transaction, ChartData, DREItem, Employee, ChatContact, CategoryDefinition } from './types';

// --- CONFIGURAÇÃO CONTÁBIL "VERDADE ABSOLUTA" ---
// Estrutura hierárquica para Óticas: Categoria > Subcategoria > Item
export const EXPENSE_CATEGORIES: CategoryDefinition[] = [
    
    // ==================================================================================
    // 1. CUSTOS VARIÁVEIS (DRE + DFC)
    // ==================================================================================
    
    // 1.1 Produtos e Mercadorias (CMV)
    {
        id: 'var_cmv_armacao',
        name: 'Compra de Armações / Solar',
        subcategory: '1.1. Produtos e Mercadorias (CMV)',
        type: 'EXPENSE',
        macroType: 'VARIABLE',
        dreType: 'VARIABLE',
        dreClass: 'VARIABLE_COST',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#F59E0B' // Amber 500
    },
    {
        id: 'var_cmv_lentes',
        name: 'Compra de Lentes (Blocos/Prontas)',
        subcategory: '1.1. Produtos e Mercadorias (CMV)',
        type: 'EXPENSE',
        macroType: 'VARIABLE',
        dreType: 'VARIABLE',
        dreClass: 'VARIABLE_COST',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#D97706' // Amber 600
    },
    {
        id: 'var_cmv_lc',
        name: 'Compra de Lentes de Contato',
        subcategory: '1.1. Produtos e Mercadorias (CMV)',
        type: 'EXPENSE',
        macroType: 'VARIABLE',
        dreType: 'VARIABLE',
        dreClass: 'VARIABLE_COST',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#B45309' // Amber 700
    },
    {
        id: 'var_cmv_acessorios',
        name: 'Acessórios para Revenda',
        subcategory: '1.1. Produtos e Mercadorias (CMV)',
        type: 'EXPENSE',
        macroType: 'VARIABLE',
        dreType: 'VARIABLE',
        dreClass: 'VARIABLE_COST',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#FBBF24' // Amber 400
    },
    {
        id: 'var_cmv_embalagens',
        name: 'Embalagens e Sacolas',
        subcategory: '1.1. Produtos e Mercadorias (CMV)',
        type: 'EXPENSE',
        macroType: 'VARIABLE',
        dreType: 'VARIABLE',
        dreClass: 'VARIABLE_COST',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#A16207' // Yellow 700
    },

    // 1.2 Serviços de Terceiros (Produção)
    {
        id: 'var_serv_lab',
        name: 'Serviços de Laboratório (Montagem)',
        subcategory: '1.2. Serviços de Terceiros (Produção)',
        type: 'EXPENSE',
        macroType: 'VARIABLE',
        dreType: 'VARIABLE',
        dreClass: 'VARIABLE_COST',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#78350F' // Amber 900
    },
    {
        id: 'var_insumos_oficina',
        name: 'Insumos de Oficina (Plaquetas/Solda)',
        subcategory: '1.2. Serviços de Terceiros (Produção)',
        type: 'EXPENSE',
        macroType: 'VARIABLE',
        dreType: 'VARIABLE',
        dreClass: 'VARIABLE_COST',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#FCD34D' // Amber 300
    },

    // 1.3 Logística e Comercial
    {
        id: 'var_frete_compra',
        name: 'Fretes sobre Compras',
        subcategory: '1.3. Logística e Comercial',
        type: 'EXPENSE',
        macroType: 'VARIABLE',
        dreType: 'VARIABLE',
        dreClass: 'VARIABLE_COST',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#CA8A04' // Yellow 600
    },
    {
        id: 'var_frete_venda',
        name: 'Fretes de Entrega / Motoboy',
        subcategory: '1.3. Logística e Comercial',
        type: 'EXPENSE',
        macroType: 'VARIABLE',
        dreType: 'VARIABLE',
        dreClass: 'VARIABLE_COST',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#84CC16' // Lime 500
    },
    {
        id: 'var_taxa_cartao',
        name: 'Taxas de Cartão',
        subcategory: '1.3. Logística e Comercial',
        type: 'EXPENSE',
        macroType: 'VARIABLE',
        dreType: 'VARIABLE', // Alguns DREs colocam como Dedução, mas aqui seguiremos como Despesa Variável Comercial
        dreClass: 'VARIABLE_COST',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#F97316' // Orange 500
    },
    {
        id: 'var_comissao_equipe',
        name: 'Comissões de Vendedores',
        subcategory: '1.3. Logística e Comercial',
        type: 'EXPENSE',
        macroType: 'VARIABLE',
        dreType: 'VARIABLE',
        dreClass: 'VARIABLE_COST',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#EC4899' // Pink 500
    },
    {
        id: 'var_comissao_parceiro',
        name: 'Comissões de Parceiros',
        subcategory: '1.3. Logística e Comercial',
        type: 'EXPENSE',
        macroType: 'VARIABLE',
        dreType: 'VARIABLE',
        dreClass: 'VARIABLE_COST',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#BE185D' // Pink 700
    },

    // ==================================================================================
    // 2. DESPESAS FIXAS (DRE + DFC)
    // ==================================================================================

    // 2.1 Pessoal e RH
    {
        id: 'fix_salarios',
        name: 'Salários Fixos (CLT)',
        subcategory: '2.1. Pessoal e RH',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#3B82F6' // Blue 500
    },
    {
        id: 'fix_prolabore',
        name: 'Pro-labore (Sócios)',
        subcategory: '2.1. Pessoal e RH',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#6366F1' // Indigo 500
    },
    {
        id: 'fix_encargos',
        name: 'Encargos Sociais (FGTS/INSS)',
        subcategory: '2.1. Pessoal e RH',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#2563EB' // Blue 600
    },
    {
        id: 'fix_beneficios',
        name: 'Benefícios (VR/VT/Saúde)',
        subcategory: '2.1. Pessoal e RH',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#8B5CF6' // Violet 500
    },
    {
        id: 'fix_uniformes',
        name: 'Uniformes e Treinamentos',
        subcategory: '2.1. Pessoal e RH',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#7C3AED' // Violet 600
    },
    {
        id: 'fix_provisao_ferias',
        name: 'Provisão Férias e 13º Salário',
        subcategory: '2.1. Pessoal e RH',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'NO_CASH_IMPACT', // ATENÇÃO: DFC = NÃO
        color: '#4F46E5' // Indigo 600
    },

    // 2.2 Ocupação e Utilidades
    {
        id: 'fix_aluguel',
        name: 'Aluguel do Imóvel',
        subcategory: '2.2. Ocupação e Utilidades',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#0EA5E9' // Sky 500
    },
    {
        id: 'fix_condominio',
        name: 'Condomínio',
        subcategory: '2.2. Ocupação e Utilidades',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#0284C7' // Sky 600
    },
    {
        id: 'fix_iptu',
        name: 'IPTU',
        subcategory: '2.2. Ocupação e Utilidades',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#0369A1' // Sky 700
    },
    {
        id: 'fix_energia_agua',
        name: 'Energia Elétrica / Água',
        subcategory: '2.2. Ocupação e Utilidades',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#06B6D4' // Cyan 500
    },
    {
        id: 'fix_internet',
        name: 'Internet e Telefonia',
        subcategory: '2.2. Ocupação e Utilidades',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#22D3EE' // Cyan 400
    },
    {
        id: 'fix_seguranca',
        name: 'Segurança e Monitoramento',
        subcategory: '2.2. Ocupação e Utilidades',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#374151' // Gray 700
    },
    {
        id: 'fix_seguro_loja',
        name: 'Seguro da Loja (Incêndio/Roubo)',
        subcategory: '2.2. Ocupação e Utilidades',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#4B5563' // Gray 600
    },

    // 2.3 Administrativo e Manutenção
    {
        id: 'fix_contabilidade',
        name: 'Contabilidade e Consultoria',
        subcategory: '2.3. Administrativo e Manutenção',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#475569' // Slate 600
    },
    {
        id: 'fix_softwares',
        name: 'Softwares (SaaS) e Licenças',
        subcategory: '2.3. Administrativo e Manutenção',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#64748B' // Slate 500
    },
    {
        id: 'fix_material_consumo',
        name: 'Material Limpeza / Escritório',
        subcategory: '2.3. Administrativo e Manutenção',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#94A3B8' // Slate 400
    },
    {
        id: 'fix_manut_predial',
        name: 'Manutenção Predial / Ar-cond.',
        subcategory: '2.3. Administrativo e Manutenção',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#10B981' // Emerald 500
    },
    {
        id: 'fix_manut_equip',
        name: 'Manutenção Equipamentos / TI',
        subcategory: '2.3. Administrativo e Manutenção',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#059669' // Emerald 600
    },

    // 2.4 Marketing
    {
        id: 'fix_mkt_digital',
        name: 'Marketing Digital (Ads)',
        subcategory: '2.4. Marketing',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#DB2777' // Pink 600
    },
    {
        id: 'fix_mkt_offline',
        name: 'Marketing Offline (Panfleto)',
        subcategory: '2.4. Marketing',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#BE185D' // Pink 700
    },
    {
        id: 'fix_brindes',
        name: 'Brindes e Promocional',
        subcategory: '2.4. Marketing',
        type: 'EXPENSE',
        macroType: 'FIXED',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'OPERATIONAL_OUTFLOW',
        color: '#EC4899' // Pink 500
    },

    // ==================================================================================
    // 3. INVESTIMENTOS (SÓ DFC - Patrimônio)
    // ==================================================================================
    
    // 3.1 Estrutura e Instalações
    {
        id: 'inv_obras',
        name: 'Obras, Reformas e Fachada',
        subcategory: '3.1. Estrutura e Instalações',
        type: 'EXPENSE',
        macroType: 'INVESTMENT',
        dreType: 'INVESTMENT', // DRE: NÃO ENTRA
        dreClass: 'INVESTMENT',
        dfcClass: 'INVESTMENT_OUTFLOW', // DFC: SIM
        color: '#A21CAF' // Fuchsia 700
    },
    {
        id: 'inv_moveis',
        name: 'Móveis, Vitrines e Expositores',
        subcategory: '3.1. Estrutura e Instalações',
        type: 'EXPENSE',
        macroType: 'INVESTMENT',
        dreType: 'INVESTMENT',
        dreClass: 'INVESTMENT',
        dfcClass: 'INVESTMENT_OUTFLOW',
        color: '#9333EA' // Purple 600
    },

    // 3.2 Tecnologia e Equipamentos
    {
        id: 'inv_equip_lab',
        name: 'Equipamentos de Laboratório',
        subcategory: '3.2. Tecnologia e Equipamentos',
        type: 'EXPENSE',
        macroType: 'INVESTMENT',
        dreType: 'INVESTMENT',
        dreClass: 'INVESTMENT',
        dfcClass: 'INVESTMENT_OUTFLOW',
        color: '#D946EF' // Fuchsia 500
    },
    {
        id: 'inv_equip_consultorio',
        name: 'Equipamentos de Consultório',
        subcategory: '3.2. Tecnologia e Equipamentos',
        type: 'EXPENSE',
        macroType: 'INVESTMENT',
        dreType: 'INVESTMENT',
        dreClass: 'INVESTMENT',
        dfcClass: 'INVESTMENT_OUTFLOW',
        color: '#C026D3' // Fuchsia 600
    },
    {
        id: 'inv_computadores',
        name: 'Computadores e Periféricos',
        subcategory: '3.2. Tecnologia e Equipamentos',
        type: 'EXPENSE',
        macroType: 'INVESTMENT',
        dreType: 'INVESTMENT',
        dreClass: 'INVESTMENT',
        dfcClass: 'INVESTMENT_OUTFLOW',
        color: '#7E22CE' // Purple 700
    },
    {
        id: 'inv_setup_soft',
        name: 'Implantação de Software (Setup)',
        subcategory: '3.2. Tecnologia e Equipamentos',
        type: 'EXPENSE',
        macroType: 'INVESTMENT',
        dreType: 'INVESTMENT',
        dreClass: 'INVESTMENT',
        dfcClass: 'INVESTMENT_OUTFLOW',
        color: '#6B21A8' // Purple 800
    },

    // 3.3 Estoque Capital
    {
        id: 'inv_estoque_inicial',
        name: 'Formação de Estoque Inicial',
        subcategory: '3.3. Estoque Capital',
        type: 'EXPENSE',
        macroType: 'INVESTMENT',
        dreType: 'INVESTMENT',
        dreClass: 'INVESTMENT',
        dfcClass: 'INVESTMENT_OUTFLOW',
        color: '#581C87' // Purple 900
    },

    // ==================================================================================
    // 4. FINANCEIRO E NÃO OPERACIONAL
    // ==================================================================================

    // 4.1 Despesas Financeiras (É Despesa)
    {
        id: 'fin_tarifas',
        name: 'Tarifas Bancárias',
        subcategory: '4.1. Despesas Financeiras',
        type: 'EXPENSE',
        macroType: 'FINANCIAL',
        dreType: 'FIXED', // Considerado despesa fixa financeira
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'FINANCING_OUTFLOW', // DFC: Financeiro
        color: '#E11D48' // Rose 600
    },
    {
        id: 'fin_iof',
        name: 'IOF e Impostos Financeiros',
        subcategory: '4.1. Despesas Financeiras',
        type: 'EXPENSE',
        macroType: 'FINANCIAL',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'FINANCING_OUTFLOW',
        color: '#9F1239' // Rose 800
    },
    {
        id: 'fin_juros',
        name: 'Pagamento de Juros s/ Empréstimo',
        subcategory: '4.1. Despesas Financeiras',
        type: 'EXPENSE',
        macroType: 'FINANCIAL',
        dreType: 'FIXED',
        dreClass: 'FIXED_EXPENSE',
        dfcClass: 'FINANCING_OUTFLOW',
        color: '#881337' // Rose 900
    },

    // 4.2 Movimentação de Passivo/PL (Não é Despesa)
    {
        id: 'mov_amortizacao',
        name: 'Pagamento de Empréstimo (Principal)',
        subcategory: '4.2. Movimentação de Passivo/PL',
        type: 'EXPENSE',
        macroType: 'FINANCIAL',
        dreType: 'INVESTMENT', // DRE: NÃO (Redução de passivo)
        dreClass: 'INVESTMENT',
        dfcClass: 'FINANCING_OUTFLOW',
        color: '#334155' // Slate 700
    },
    {
        id: 'mov_lucros',
        name: 'Distribuição de Lucros / Dividendos',
        subcategory: '4.2. Movimentação de Passivo/PL',
        type: 'EXPENSE',
        macroType: 'FINANCIAL',
        dreType: 'DEDUCTION', // DRE: SAI DO LUCRO ACUMULADO (Abaixo da linha)
        dreClass: 'SALES_DEDUCTION', 
        dfcClass: 'FINANCING_OUTFLOW',
        color: '#16A34A' // Green 600
    },
    {
        id: 'mov_reserva',
        name: 'Aporte para Reserva de Emergência',
        subcategory: '4.2. Movimentação de Passivo/PL',
        type: 'EXPENSE',
        macroType: 'FINANCIAL',
        dreType: 'INVESTMENT', // DRE: NÃO (Transferência)
        dreClass: 'INVESTMENT',
        dfcClass: 'FINANCING_OUTFLOW',
        color: '#15803D' // Green 700
    }
];

export const MOCK_LEADS: Lead[] = [
  // Captação
  { id: '1', name: 'Maria Silva', phone: '(11) 99999-1234', status: 'NOVO', value: 0, lastContact: '2h atrás', funnelId: 'captacao' },
  { id: '2', name: 'João Souza', phone: '(11) 98888-4321', status: 'CONTATO', value: 0, lastContact: '1d atrás', funnelId: 'captacao' },
  { id: '3', name: 'Ana Pereira', phone: '(21) 97777-5678', status: 'AGENDADO', value: 0, lastContact: '3d atrás', funnelId: 'captacao' },
  // Venda
  { id: '4', name: 'Carlos Lima', phone: '(31) 96666-8765', status: 'ORCAMENTO', value: 1500, lastContact: '1w atrás', funnelId: 'venda' },
  { id: '5', name: 'Roberto Costa', phone: '(41) 95555-4321', status: 'NEGOCIACAO', value: 900, lastContact: '10m atrás', funnelId: 'venda' },
  { id: '6', name: 'Julia Roberts', phone: '(11) 91234-5678', status: 'VENDA', value: 3200, lastContact: '2d atrás', funnelId: 'venda' },
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: '1', description: 'Venda Óculos RayBan', amount: 1200.00, type: 'INCOME', category: 'Vendas', dateAccrual: '2023-10-25', dateDue: '2023-10-25', status: 'PAGO', paymentMethod: 'Cartão Crédito 3x', dreType: 'VARIABLE', dfcClass: 'OPERATIONAL_INFLOW' },
  { id: '2', description: 'Aluguel Loja', amount: 3500.00, type: 'EXPENSE', category: 'Aluguel e Condomínio', dateAccrual: '2023-10-05', dateDue: '2023-10-05', status: 'PAGO', provider: 'Imobiliária Central', dreType: 'FIXED', dfcClass: 'OPERATIONAL_OUTFLOW' },
  { id: '3', description: 'Compra Lentes Hoya', amount: 1800.00, type: 'EXPENSE', category: 'Compra de Lentes (Blocos/Prontas)', dateAccrual: '2023-10-26', dateDue: '2023-10-26', status: 'PENDENTE', provider: 'Hoya Brasil', dreType: 'VARIABLE', dfcClass: 'OPERATIONAL_OUTFLOW' },
  { id: '4', description: 'Venda Lente Contato', amount: 450.00, type: 'INCOME', category: 'Vendas', dateAccrual: '2023-10-26', dateDue: '2023-10-26', status: 'PAGO', paymentMethod: 'Pix', dreType: 'VARIABLE', dfcClass: 'OPERATIONAL_INFLOW' },
  { id: '5', description: 'Conta de Luz', amount: 320.50, type: 'EXPENSE', category: 'Energia Elétrica', dateAccrual: '2023-10-28', dateDue: '2023-10-28', status: 'PENDENTE', provider: 'Enel', dreType: 'FIXED', dfcClass: 'OPERATIONAL_OUTFLOW' },
  { id: '6', description: 'Internet Fibra', amount: 120.00, type: 'EXPENSE', category: 'Internet e Telefonia', dateAccrual: '2023-10-20', dateDue: '2023-10-20', status: 'ATRASADO', provider: 'Vivo', dreType: 'FIXED', dfcClass: 'OPERATIONAL_OUTFLOW' },
];

export const CASH_FLOW_DATA: ChartData[] = [
  { name: 'Jan', value: 4000 },
  { name: 'Fev', value: 3000 },
  { name: 'Mar', value: 2000 },
  { name: 'Abr', value: 2780 },
  { name: 'Mai', value: 1890 },
  { name: 'Jun', value: 2390 },
  { name: 'Jul', value: 3490 },
];

export const EXPENSE_DATA: ChartData[] = [
  { name: 'Pessoal', value: 4000 },
  { name: 'Aluguel', value: 3000 },
  { name: 'Fornecedores', value: 3000 },
  { name: 'Marketing', value: 1000 },
];

// Dados para o Gráfico de Barras DFC (Operacional, Investimento, Financiamento)
export const DFC_CHART_DATA = [
    { name: 'Mai', operational: 8500, investment: -1200, financing: -500 },
    { name: 'Jun', operational: 9200, investment: -3000, financing: -500 },
    { name: 'Jul', operational: 11000, investment: 0, financing: -2000 },
    { name: 'Ago', operational: 7800, investment: -500, financing: -500 },
    { name: 'Set', operational: 12500, investment: -8000, financing: -500 }, // Grande investimento (ex: reforma)
    { name: 'Out', operational: 14000, investment: -1000, financing: -3000 }, // Distribuição de lucros
];

export const DRE_MOCK: DREItem[] = [
    { label: 'Receita Bruta de Vendas', value: 150000, type: 'CREDIT', level: 1 },
    { label: '(-) Deduções e Impostos', value: 12000, type: 'DEBIT', level: 1 },
    { label: '(=) Receita Líquida', value: 138000, type: 'RESULT', level: 1 },
    { label: '(-) Custo das Mercadorias (CMV)', value: 45000, type: 'DEBIT', level: 1 },
    { label: '(=) Lucro Bruto', value: 93000, type: 'RESULT', level: 1 },
    { label: '(-) Despesas Operacionais', value: 0, type: 'DEBIT', level: 1 },
    { label: 'Pessoal e Salários', value: 25000, type: 'DEBIT', level: 2 },
    { label: 'Aluguel e Condomínio', value: 5000, type: 'DEBIT', level: 2 },
    { label: 'Marketing', value: 3000, type: 'DEBIT', level: 2 },
    { label: '(=) Resultado Operacional (EBITDA)', value: 60000, type: 'RESULT', level: 1 },
    { label: '(-) Depreciação / Amortização', value: 1000, type: 'DEBIT', level: 1 },
    { label: '(=) Lucro Líquido', value: 59000, type: 'RESULT', level: 1 },
];

// NOVO: MOCK DFC (Fluxo de Caixa)
export const DFC_MOCK: DREItem[] = [
    // 1. Atividades Operacionais
    { label: 'ATIVIDADES OPERACIONAIS', value: 0, type: 'RESULT', level: 1 },
    { label: '(+) Recebimento de Vendas', value: 142000, type: 'CREDIT', level: 2 },
    { label: '(-) Pagamento de Fornecedores', value: 48000, type: 'DEBIT', level: 2 },
    { label: '(-) Pagamento de Despesas Fixas', value: 35000, type: 'DEBIT', level: 2 },
    { label: '(=) Geração de Caixa Operacional', value: 59000, type: 'RESULT', level: 1 },
    
    // 2. Atividades de Investimento
    { label: 'ATIVIDADES DE INVESTIMENTO', value: 0, type: 'RESULT', level: 1 },
    { label: '(-) Compra de Equipamentos', value: 15000, type: 'DEBIT', level: 2 },
    { label: '(-) Reformas', value: 5000, type: 'DEBIT', level: 2 },
    { label: '(=) Consumo de Caixa (Investimentos)', value: -20000, type: 'RESULT', level: 1 },

    // 3. Atividades de Financiamento
    { label: 'ATIVIDADES DE FINANCIAMENTO', value: 0, type: 'RESULT', level: 1 },
    { label: '(-) Distribuição de Lucros', value: 10000, type: 'DEBIT', level: 2 },
    { label: '(=) Consumo de Caixa (Financiamento)', value: -10000, type: 'RESULT', level: 1 },

    // 4. Resumo
    { label: 'VARIAÇÃO TOTAL DO CAIXA', value: 29000, type: 'RESULT', level: 1 },
];

export const MOCK_EMPLOYEES: Employee[] = [
    { id: '1', name: 'Fernanda Costa', role: 'Gerente', avatar: 'FC', salesCurrent: 45000, salesTarget: 50000, conversionRate: 32 },
    { id: '2', name: 'Rafael Santos', role: 'Vendedor', avatar: 'RS', salesCurrent: 28000, salesTarget: 35000, conversionRate: 28 },
    { id: '3', name: 'Juliana Almeida', role: 'Vendedora', avatar: 'JA', salesCurrent: 38000, salesTarget: 35000, conversionRate: 41 },
];

export const MOCK_CHATS: ChatContact[] = [
    { id: '1', name: 'Maria Silva', lastMessage: 'Gostaria de agendar um exame.', time: '10:30', unread: 2, avatar: 'MS' },
    { id: '2', name: 'João Souza', lastMessage: 'Obrigado pelo atendimento!', time: 'Ontem', unread: 0, avatar: 'JS' },
    { id: '3', name: 'Fornecedor Hoya', lastMessage: 'Seu pedido saiu para entrega.', time: 'Ontem', unread: 0, avatar: 'FH' },
];
