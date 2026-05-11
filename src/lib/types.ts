export type ReceiptExtraction = {
  merchantName: string;
  date: string;
  currency: string;
  grandTotal: string;
};

export type ReceiptRecord = ReceiptExtraction & {
  id: string;
  email: string;
  receiptFileName: string;
  createdAt: string;
};

export type ReceiptStorageEnvelope = {
  email: string;
  receipts: ReceiptRecord[];
};
