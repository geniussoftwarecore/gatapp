import AsyncStorage from "@react-native-async-storage/async-storage";

export interface Distributor {
  id: string;
  name: string;
  phone: string;
  address: string;
  type: "distributor" | "contractor";
  creditLimit: number;
  currentBalance: number;
  notes: string;
  isActive: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
}

export interface InvoiceItem {
  id: string;
  categoryId: string;
  categoryName: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  distributorId: string;
  distributorName: string;
  date: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  total: number;
  notes: string;
  isPaid: boolean;
}

export interface Voucher {
  id: string;
  voucherNumber: string;
  type: "receipt" | "payment";
  distributorId: string;
  distributorName: string;
  amount: number;
  date: string;
  description: string;
}

export interface Transaction {
  id: string;
  distributorId: string;
  date: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
  type: "invoice" | "receipt" | "payment" | "opening";
  referenceId?: string;
}

const KEYS = {
  DISTRIBUTORS: "distributors",
  CATEGORIES: "categories",
  INVOICES: "invoices",
  VOUCHERS: "vouchers",
  TRANSACTIONS: "transactions",
  SETTINGS: "settings",
};

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function generateNumber(prefix: string): string {
  const timestamp = Date.now().toString().slice(-6);
  return `${prefix}-${timestamp}`;
}

export const distributorStorage = {
  async getAll(): Promise<Distributor[]> {
    const data = await AsyncStorage.getItem(KEYS.DISTRIBUTORS);
    return data ? JSON.parse(data) : [];
  },

  async getById(id: string): Promise<Distributor | null> {
    const all = await this.getAll();
    return all.find((d) => d.id === id) || null;
  },

  async getByType(type: "distributor" | "contractor"): Promise<Distributor[]> {
    const all = await this.getAll();
    return all.filter((d) => d.type === type);
  },

  async create(data: Omit<Distributor, "id" | "createdAt">): Promise<Distributor> {
    const all = await this.getAll();
    const newItem: Distributor = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    all.push(newItem);
    await AsyncStorage.setItem(KEYS.DISTRIBUTORS, JSON.stringify(all));
    return newItem;
  },

  async update(id: string, data: Partial<Distributor>): Promise<Distributor | null> {
    const all = await this.getAll();
    const index = all.findIndex((d) => d.id === id);
    if (index === -1) return null;
    all[index] = { ...all[index], ...data };
    await AsyncStorage.setItem(KEYS.DISTRIBUTORS, JSON.stringify(all));
    return all[index];
  },

  async delete(id: string): Promise<boolean> {
    const all = await this.getAll();
    const filtered = all.filter((d) => d.id !== id);
    if (filtered.length === all.length) return false;
    await AsyncStorage.setItem(KEYS.DISTRIBUTORS, JSON.stringify(filtered));
    return true;
  },

  async updateBalance(id: string, amount: number): Promise<void> {
    const distributor = await this.getById(id);
    if (distributor) {
      await this.update(id, {
        currentBalance: distributor.currentBalance + amount,
      });
    }
  },
};

export const categoryStorage = {
  async getAll(): Promise<Category[]> {
    const data = await AsyncStorage.getItem(KEYS.CATEGORIES);
    return data ? JSON.parse(data) : [];
  },

  async getById(id: string): Promise<Category | null> {
    const all = await this.getAll();
    return all.find((c) => c.id === id) || null;
  },

  async create(data: Omit<Category, "id">): Promise<Category> {
    const all = await this.getAll();
    const newItem: Category = {
      ...data,
      id: generateId(),
    };
    all.push(newItem);
    await AsyncStorage.setItem(KEYS.CATEGORIES, JSON.stringify(all));
    return newItem;
  },

  async update(id: string, data: Partial<Category>): Promise<Category | null> {
    const all = await this.getAll();
    const index = all.findIndex((c) => c.id === id);
    if (index === -1) return null;
    all[index] = { ...all[index], ...data };
    await AsyncStorage.setItem(KEYS.CATEGORIES, JSON.stringify(all));
    return all[index];
  },

  async delete(id: string): Promise<boolean> {
    const all = await this.getAll();
    const filtered = all.filter((c) => c.id !== id);
    if (filtered.length === all.length) return false;
    await AsyncStorage.setItem(KEYS.CATEGORIES, JSON.stringify(filtered));
    return true;
  },
};

export const invoiceStorage = {
  async getAll(): Promise<Invoice[]> {
    const data = await AsyncStorage.getItem(KEYS.INVOICES);
    return data ? JSON.parse(data) : [];
  },

  async getById(id: string): Promise<Invoice | null> {
    const all = await this.getAll();
    return all.find((i) => i.id === id) || null;
  },

  async create(data: Omit<Invoice, "id" | "invoiceNumber">): Promise<Invoice> {
    const all = await this.getAll();
    const newItem: Invoice = {
      ...data,
      id: generateId(),
      invoiceNumber: generateNumber("INV"),
    };
    all.push(newItem);
    await AsyncStorage.setItem(KEYS.INVOICES, JSON.stringify(all));

    await transactionStorage.create({
      distributorId: data.distributorId,
      date: data.date,
      description: `فاتورة مبيعات رقم ${newItem.invoiceNumber}`,
      debit: data.total,
      credit: 0,
      type: "invoice",
      referenceId: newItem.id,
    });

    await distributorStorage.updateBalance(data.distributorId, data.total);

    return newItem;
  },

  async delete(id: string): Promise<boolean> {
    const all = await this.getAll();
    const invoice = all.find((i) => i.id === id);
    if (!invoice) return false;
    
    const filtered = all.filter((i) => i.id !== id);
    await AsyncStorage.setItem(KEYS.INVOICES, JSON.stringify(filtered));
    
    await distributorStorage.updateBalance(invoice.distributorId, -invoice.total);
    
    return true;
  },
};

export const voucherStorage = {
  async getAll(): Promise<Voucher[]> {
    const data = await AsyncStorage.getItem(KEYS.VOUCHERS);
    return data ? JSON.parse(data) : [];
  },

  async getById(id: string): Promise<Voucher | null> {
    const all = await this.getAll();
    return all.find((v) => v.id === id) || null;
  },

  async create(data: Omit<Voucher, "id" | "voucherNumber">): Promise<Voucher> {
    const all = await this.getAll();
    const prefix = data.type === "receipt" ? "REC" : "PAY";
    const newItem: Voucher = {
      ...data,
      id: generateId(),
      voucherNumber: generateNumber(prefix),
    };
    all.push(newItem);
    await AsyncStorage.setItem(KEYS.VOUCHERS, JSON.stringify(all));

    const isReceipt = data.type === "receipt";
    await transactionStorage.create({
      distributorId: data.distributorId,
      date: data.date,
      description: `${isReceipt ? "سند قبض" : "سند صرف"} رقم ${newItem.voucherNumber}`,
      debit: isReceipt ? 0 : data.amount,
      credit: isReceipt ? data.amount : 0,
      type: data.type,
      referenceId: newItem.id,
    });

    const balanceChange = isReceipt ? -data.amount : data.amount;
    await distributorStorage.updateBalance(data.distributorId, balanceChange);

    return newItem;
  },

  async delete(id: string): Promise<boolean> {
    const all = await this.getAll();
    const voucher = all.find((v) => v.id === id);
    if (!voucher) return false;
    
    const filtered = all.filter((v) => v.id !== id);
    await AsyncStorage.setItem(KEYS.VOUCHERS, JSON.stringify(filtered));
    
    const isReceipt = voucher.type === "receipt";
    const balanceChange = isReceipt ? voucher.amount : -voucher.amount;
    await distributorStorage.updateBalance(voucher.distributorId, balanceChange);
    
    return true;
  },
};

export const transactionStorage = {
  async getAll(): Promise<Transaction[]> {
    const data = await AsyncStorage.getItem(KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  },

  async getByDistributor(distributorId: string): Promise<Transaction[]> {
    const all = await this.getAll();
    return all
      .filter((t) => t.distributorId === distributorId)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  },

  async create(data: Omit<Transaction, "id" | "balance">): Promise<Transaction> {
    const all = await this.getAll();
    const distributorTransactions = all.filter(
      (t) => t.distributorId === data.distributorId
    );
    const lastBalance =
      distributorTransactions.length > 0
        ? distributorTransactions[distributorTransactions.length - 1].balance
        : 0;

    const newItem: Transaction = {
      ...data,
      id: generateId(),
      balance: lastBalance + data.debit - data.credit,
    };
    all.push(newItem);
    await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(all));
    return newItem;
  },
};

export const settingsStorage = {
  async getPassword(): Promise<string> {
    const settings = await AsyncStorage.getItem(KEYS.SETTINGS);
    if (settings) {
      const parsed = JSON.parse(settings);
      return parsed.password || "1234";
    }
    return "1234";
  },

  async setPassword(password: string): Promise<void> {
    const settings = await AsyncStorage.getItem(KEYS.SETTINGS);
    const parsed = settings ? JSON.parse(settings) : {};
    parsed.password = password;
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(parsed));
  },
};

export const statsStorage = {
  async getDashboardStats(): Promise<{
    totalDistributors: number;
    totalContractors: number;
    totalInvoices: number;
    totalReceivables: number;
  }> {
    const distributors = await distributorStorage.getAll();
    const invoices = await invoiceStorage.getAll();

    const totalDistributors = distributors.filter(
      (d) => d.type === "distributor"
    ).length;
    const totalContractors = distributors.filter(
      (d) => d.type === "contractor"
    ).length;
    const totalInvoices = invoices.length;
    const totalReceivables = distributors.reduce(
      (sum, d) => sum + d.currentBalance,
      0
    );

    return {
      totalDistributors,
      totalContractors,
      totalInvoices,
      totalReceivables,
    };
  },
};
