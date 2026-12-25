export type DocumentKind = "INVOICE" | "RECEIPT" | "QUOTATION";
export type PaymentStatus = "UNPAID" | "PARTIAL" | "PAID";

export interface InvoiceLineItem {
  id: string;
  description: string;
  qty: number;
  rate: number;
}

export interface InvoiceRecord {
  id: string;
  kind: DocumentKind;
  number: string;
  invoiceDate: string;
  dueDate: string;
  status: PaymentStatus;
  clientName: string;
  clientAddress: string;
  clientPhone: string;
  clientEmail: string;
  items: InvoiceLineItem[];
  discountPercent: number;
  taxPercent: number;
  amountPaid: number;
  notes: string;
  showBankDetails: boolean;
  updatedAt: string;
}

export interface InvoiceSenderSettings {
  senderName: string;
  address: string;
  email: string;
  phone: string;
  bankBranch: string;
  accountNo: string;
  ifscCode: string;
  upiId: string;
  footerMessage: string;
  numberPrefix: string;
  nextSequence: number;
}

export interface InvoiceDatabase {
  settings: InvoiceSenderSettings;
  invoices: InvoiceRecord[];
}
