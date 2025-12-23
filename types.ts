

export type TransactionType = 'INCOME' | 'EXPENSE';

// Atualizado para string para aceitar as novas categorias dinâmicas
export type TransactionCategory = string; 

export type PaymentCondition = 'SINGLE' | 'INSTALLMENT' | 'RECURRING';

// NÍVEL 1: DRE (Income Statement)
export type DreType = 'FIXED' | 'VARIABLE' | 'DEDUCTION' | 'INVESTMENT';

// NÍVEL 2: DRE Classificação Detalhada
export type DreClass = 'GROSS_REVENUE' | 'SALES_DEDUCTION' | 'VARIABLE_COST' | 'FIXED_EXPENSE' | 'INVESTMENT';

// NÍVEL 3: DFC (Cash Flow)
// Adicionado 'NO_CASH_IMPACT' para provisões que afetam DRE mas não DFC
export type DfcClass = 'OPERATIONAL_INFLOW' | 'OPERATIONAL_OUTFLOW' | 'INVESTMENT_OUTFLOW' | 'FINANCING_OUTFLOW' | 'NO_CASH_IMPACT';

// NOVO: Macro Tipo para Agrupamento Visual (Fixo vs Variável)
export type MacroType = 'FIXED' | 'VARIABLE' | 'INVESTMENT' | 'FINANCIAL';

export interface CategoryDefinition {
    id: string;
    name: string;
    subcategory: string; // Hierarquia 2 (Ex: "1.1 Pessoal e RH")
    type: TransactionType;
    macroType?: MacroType; // Hierarquia 1 (Ex: "FIXED")
    dreType: DreType;
    dreClass: DreClass;
    dfcClass: DfcClass;
    color?: string;
}

export interface Transaction {
  id: string;
  tenantId?: string;
  
  // Agrupadores
  groupId?: string | null;       
  recurrenceId?: string | null;  
  
  // Descritivos
  description: string;
  amount: number;                
  amountPaid?: number;           
  type: TransactionType;
  category: TransactionCategory;

  // Classificação Contábil (Novo)
  dreType?: DreType;
  dreClass?: DreClass;
  dfcClass?: DfcClass;
  
  // Condição
  paymentCondition?: PaymentCondition;
  isEstimated?: boolean;         
  installmentNumber?: number;    
  totalInstallments?: number;    
  
  // Datas Cruciais
  dateAccrual: string;           
  dateDue: string;               
  datePayment?: string | null;   
  
  status: 'PAGO' | 'PENDENTE' | 'ATRASADO';
  provider?: string;             
  paymentMethod?: string;
  // Adicionando campo metadata para armazenar informações extras como itens da venda ou dados do cliente
  metadata?: any;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  status: string;
  value: number;
  lastContact: string;
  funnelId: 'captacao' | 'venda' | 'pos-venda' | 'reativacao';
}

export interface KPI {
  label: string;
  value: string | number;
  change: number; 
  type: 'currency' | 'number' | 'percent';
}

export interface ChartData {
  name: string;
  value: number;
  [key: string]: string | number | undefined;
}

export interface DREItem {
    label: string;
    value: number;
    type: 'CREDIT' | 'DEBIT' | 'RESULT';
    level: number;
}

export type UserRole = 'superadmin' | 'tenant_admin' | 'manager' | 'seller' | 'doctor' | 'financial';
export type AppModule = 'commercial' | 'financial' | 'management' | 'settings';

export interface UserProfile {
    uid: string;
    email: string;
    name: string;
    tenantId: string;
    tenantName?: string;
    role: UserRole;
    permissions?: AppModule[];
    avatar?: string;
    status?: 'active' | 'pending' | 'blocked';
}

export interface Employee {
    id: string;
    name: string;
    role: string;
    avatar: string;
    salesCurrent: number;
    salesTarget: number;
    conversionRate: number;
}

export interface ChatContact {
    id: string;
    name: string;
    lastMessage: string;
    time: string;
    unread: number;
    avatar: string;
}
