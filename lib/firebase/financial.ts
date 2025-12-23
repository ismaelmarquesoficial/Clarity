
import { writeBatch, doc, collection, Timestamp, updateDoc, deleteDoc, getDocs, query, where, addDoc, arrayUnion, increment } from "firebase/firestore";
import { db } from "./client";
import { Transaction, DreType, DreClass, DfcClass } from "../../types";
import { EXPENSE_CATEGORIES } from "../../constants";

// Função segura para adicionar meses sem transbordar dias (Ex: 31/10 + 1 mês = 30/11)
const addMonths = (date: Date, months: number): Date => {
    const d = new Date(date);
    const day = d.getDate();
    d.setMonth(d.getMonth() + months);
    if (d.getDate() !== day) {
        d.setDate(0); // Volta para o último dia do mês anterior se houver transbordo
    }
    return d;
};

export interface SaleItem {
    name: string;
    qty: number;
    price: number;
    discount: number; 
}

export interface ExpenseFormData {
    tenantId: string;
    description: string;
    provider: string;
    category: string;
    totalValue: number;
    paymentCondition: 'SINGLE' | 'INSTALLMENT' | 'RECURRING';
    installments?: number;
    isIndefinite?: boolean;
    repeatMonths?: number;
    isVariableValue?: boolean;
    dateAccrual: string;
    firstDueDate: string;
    isPaid: boolean;
    paymentDate?: string;
    amountPaid?: number;
    paymentMethod?: string;
    customDreType?: DreType;
    customDreClass?: DreClass;
    customDfcClass?: DfcClass;
}

export interface IncomeFormData {
    tenantId: string;
    clientName: string;
    clientPhone?: string;
    clientEmail?: string;
    items: SaleItem[];
    totalGross: number;
    discount: number;
    interestPercent?: number; 
    dateSale: string;
    paymentMethod: string;
    feePercent: number;
    installments: {
        number: number;
        dateDue: string;
        grossValue: number;
        netValue: number;
    }[];
}

export async function deleteTransaction(id: string) {
    const docRef = doc(db, "transactions", id);
    await deleteDoc(docRef);
}

export async function markAsPaid(id: string, amount?: number) {
    const docRef = doc(db, "transactions", id);
    const today = new Date().toISOString();
    const updateData: any = {
        status: 'PAGO',
        datePayment: today
    };
    if (amount !== undefined) {
        updateData.amountPaid = Number(amount.toFixed(2));
    }
    await updateDoc(docRef, updateData);
}

async function upsertCustomer(data: IncomeFormData) {
    try {
        const customersRef = collection(db, "customers");
        const q = query(customersRef, where("tenantId", "==", data.tenantId));
        const querySnapshot = await getDocs(q);
        
        const existingCustomer = querySnapshot.docs.find(doc => doc.data().name === data.clientName);

        const saleRecord = {
            date: data.dateSale,
            items: data.items,
            total: Number((data.totalGross - data.discount).toFixed(2)),
            paymentMethod: data.paymentMethod
        };

        if (!existingCustomer) {
            await addDoc(customersRef, {
                tenantId: data.tenantId,
                name: data.clientName || "Cliente Final",
                phone: data.clientPhone || "",
                email: data.clientEmail || "",
                totalSpent: Number((data.totalGross - data.discount).toFixed(2)),
                lastPurchase: data.dateSale,
                purchaseHistory: [saleRecord],
                createdAt: new Date().toISOString()
            });
        } else {
            await updateDoc(doc(db, "customers", existingCustomer.id), {
                phone: data.clientPhone || existingCustomer.data().phone || "",
                email: data.clientEmail || existingCustomer.data().email || "",
                totalSpent: increment(Number((data.totalGross - data.discount).toFixed(2))),
                lastPurchase: data.dateSale,
                purchaseHistory: arrayUnion(saleRecord)
            });
        }
    } catch (e) {
        console.warn("Falha ao salvar cliente, prosseguindo com a venda:", e);
    }
}

export async function createIncome(data: IncomeFormData) {
    await upsertCustomer(data);

    const batch = writeBatch(db);
    const groupId = Math.random().toString(36).substr(2, 9);
    const collectionRef = collection(db, "transactions");

    // Garantir que a data de competência use o fuso local do input para evitar shift UTC
    const accrualDate = new Date(data.dateSale + 'T12:00:00').toISOString();
    const itemsSummary = data.items.map(i => `${i.qty}x ${i.name}`).join(', ');

    data.installments.forEach((inst) => {
        const docRef = doc(collectionRef);
        
        const isEntry = inst.number === 0;
        const isImmediate = (data.paymentMethod === 'DINHEIRO' || data.paymentMethod === 'PIX' || data.paymentMethod === 'DEBITO');
        const isPaidNow = isEntry || (isImmediate && inst.number === 1);

        const metadata = {
            items: data.items.map(i => ({
                name: i.name || "Item",
                qty: Number(i.qty) || 1,
                price: Number(i.price) || 0,
                discount: Number(i.discount) || 0
            })),
            clientName: data.clientName || "Cliente Final",
            clientPhone: data.clientPhone || "",
            clientEmail: data.clientEmail || ""
        };

        const payload: any = {
            id: docRef.id,
            tenantId: data.tenantId,
            type: 'INCOME',
            category: 'Vendas',
            description: isEntry 
                ? `Entrada: ${data.clientName} - [${itemsSummary}]`
                : `Parcela ${inst.number}: ${data.clientName} - [${itemsSummary}]`,
            amount: Number(inst.grossValue.toFixed(2)),
            amountPaid: isPaidNow ? Number(inst.netValue.toFixed(2)) : 0,
            discount: Number((data.discount / (data.installments.length || 1)).toFixed(2)),
            interestApplied: Number(data.interestPercent || 0),
            status: isPaidNow ? 'PAGO' : 'PENDENTE',
            dreType: 'VARIABLE',
            dreClass: 'GROSS_REVENUE',
            dfcClass: 'OPERATIONAL_INFLOW',
            groupId: groupId,
            paymentMethod: data.paymentMethod,
            installmentNumber: inst.number,
            totalInstallments: data.installments.length,
            paymentCondition: data.installments.length > 1 ? 'INSTALLMENT' : 'SINGLE',
            dateAccrual: accrualDate,
            dateDue: new Date(inst.dateDue + 'T12:00:00').toISOString(),
            datePayment: isPaidNow ? accrualDate : null,
            createdAt: new Date().toISOString(),
            metadata: metadata
        };

        batch.set(docRef, payload);
    });

    try {
        await batch.commit();
    } catch (err: any) {
        console.error("Erro ao persistir batch financeiro:", err);
        throw new Error("Erro de conexão com o banco de dados. Verifique sua rede.");
    }
}

export async function createExpense(data: ExpenseFormData) {
    const batch = writeBatch(db);
    const commonId = Math.random().toString(36).substr(2, 9);
    const collectionRef = collection(db, "transactions");

    let dreType: DreType = 'FIXED';
    let dreClass: DreClass = 'FIXED_EXPENSE';
    let dfcClass: DfcClass = 'OPERATIONAL_OUTFLOW';

    if (data.customDreType && data.customDreClass && data.customDfcClass) {
        dreType = data.customDreType;
        dreClass = data.customDreClass;
        dfcClass = data.customDfcClass;
    } else {
        const categoryDef = EXPENSE_CATEGORIES.find(c => c.name === data.category);
        if (categoryDef) {
            dreType = categoryDef.dreType;
            dreClass = categoryDef.dreClass;
            dfcClass = categoryDef.dfcClass;
        }
    }

    let loopCount = 1;
    if (data.paymentCondition === 'INSTALLMENT') {
        loopCount = data.installments || 2;
    } else if (data.paymentCondition === 'RECURRING') {
        loopCount = data.isIndefinite ? 12 : (data.repeatMonths || 12);
    }

    let installmentValue = data.totalValue;
    if (data.paymentCondition === 'INSTALLMENT') {
        installmentValue = data.totalValue / loopCount;
    }

    for (let i = 0; i < loopCount; i++) {
        const docRef = doc(collectionRef);
        const baseDueDate = new Date(data.firstDueDate + 'T12:00:00');
        const dueDate = addMonths(baseDueDate, i);
        
        let accrualDate: Date;
        if (data.paymentCondition === 'RECURRING') {
             accrualDate = addMonths(new Date(data.dateAccrual + 'T12:00:00'), i);
        } else {
             accrualDate = new Date(data.dateAccrual + 'T12:00:00');
        }

        let finalDescription = data.description;
        if (data.paymentCondition === 'INSTALLMENT') {
            finalDescription = `${data.description} (${i+1}/${loopCount})`;
        } else if (data.paymentCondition === 'RECURRING') {
             const monthName = accrualDate.toLocaleString('pt-BR', { month: 'short' });
             const year = accrualDate.getFullYear();
             finalDescription = `${data.description} - ${monthName}/${year}`;
        }

        const isThisPaid = i === 0 && data.isPaid;

        const payload: any = {
            id: docRef.id,
            tenantId: data.tenantId,
            type: 'EXPENSE',
            category: data.category,
            provider: data.provider,
            description: finalDescription,
            amount: Number(installmentValue.toFixed(2)),
            status: isThisPaid ? 'PAGO' : 'PENDENTE',
            dreType: dreType,
            dreClass: dreClass,
            dfcClass: dfcClass,
            groupId: data.paymentCondition === 'INSTALLMENT' ? commonId : null,
            recurrenceId: data.paymentCondition === 'RECURRING' ? commonId : null,
            installmentNumber: i + 1,
            totalInstallments: loopCount,
            paymentCondition: data.paymentCondition,
            isEstimated: data.paymentCondition === 'RECURRING' && data.isVariableValue && i > 0,
            dateAccrual: accrualDate.toISOString(),
            dateDue: dueDate.toISOString(),
            datePayment: isThisPaid ? new Date(data.paymentDate + 'T12:00:00').toISOString() : null,
            paymentMethod: isThisPaid ? data.paymentMethod : null,
            createdAt: new Date().toISOString()
        };

        batch.set(docRef, payload);
    }
    await batch.commit();
}

export async function updateTransaction(id: string, data: Partial<ExpenseFormData>) {
    const docRef = doc(db, "transactions", id);
    let dreMetadata = {};
    if (data.category) {
        const categoryDef = EXPENSE_CATEGORIES.find(c => c.name === data.category);
        if (categoryDef) {
            dreMetadata = {
                dreType: categoryDef.dreType,
                dreClass: categoryDef.dreClass,
                dfcClass: categoryDef.dfcClass,
            };
        }
    }
    const payload: any = { ...dreMetadata };
    if (data.description) payload.description = data.description;
    if (data.provider) payload.provider = data.provider;
    if (data.category) payload.category = data.category;
    if (data.totalValue) payload.amount = Number(Number(data.totalValue).toFixed(2));
    if (data.dateAccrual) payload.dateAccrual = new Date(data.dateAccrual + 'T12:00:00').toISOString();
    if (data.firstDueDate) payload.dateDue = new Date(data.firstDueDate + 'T12:00:00').toISOString();
    if (data.isPaid !== undefined) {
        payload.status = data.isPaid ? 'PAGO' : 'PENDENTE';
        payload.datePayment = data.isPaid && data.paymentDate ? new Date(data.paymentDate + 'T12:00:00').toISOString() : null;
        payload.paymentMethod = data.isPaid ? data.paymentMethod : null;
        if (data.isPaid && data.totalValue) payload.amountPaid = Number(data.totalValue.toFixed(2));
    }
    await updateDoc(docRef, payload);
}
