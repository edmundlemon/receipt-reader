import { ReceiptRecord, ReceiptStorageEnvelope } from '@/lib/types';

function sanitizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function storageKey(email: string) {
  return `receipt-reader:${sanitizeEmail(email)}:receipts`;
}

function getLocalStorageOrThrow() {
  if (typeof window === 'undefined') {
    throw new Error('Browser storage is only available in the browser.');
  }
  return window.localStorage;
}

export function getReceiptsByEmailFromBrowser(email: string): ReceiptStorageEnvelope {
  const normalizedEmail = sanitizeEmail(email);
  const localStorage = getLocalStorageOrThrow();
  const key = storageKey(normalizedEmail);
  const raw = localStorage.getItem(key);

  if (!raw) {
    return { email: normalizedEmail, receipts: [] };
  }

  try {
    const parsed = JSON.parse(raw) as ReceiptStorageEnvelope;
    return {
      email: normalizedEmail,
      receipts: Array.isArray(parsed.receipts) ? parsed.receipts : []
    };
  } catch {
    return { email: normalizedEmail, receipts: [] };
  }
}

export function saveReceiptToBrowser(record: ReceiptRecord): ReceiptStorageEnvelope {
  const normalizedEmail = sanitizeEmail(record.email);
  const localStorage = getLocalStorageOrThrow();
  const current = getReceiptsByEmailFromBrowser(normalizedEmail);

  const updated: ReceiptStorageEnvelope = {
    email: normalizedEmail,
    receipts: [record, ...current.receipts]
  };

  localStorage.setItem(storageKey(normalizedEmail), JSON.stringify(updated));
  return updated;
}

export function updateReceiptInBrowser(email: string, updatedRecord: ReceiptRecord): ReceiptStorageEnvelope {
  const normalizedEmail = sanitizeEmail(email);
  const localStorage = getLocalStorageOrThrow();
  const current = getReceiptsByEmailFromBrowser(normalizedEmail);

  const updated: ReceiptStorageEnvelope = {
    email: normalizedEmail,
    receipts: current.receipts.map((receipt) => (receipt.id === updatedRecord.id ? updatedRecord : receipt))
  };

  localStorage.setItem(storageKey(normalizedEmail), JSON.stringify(updated));
  return updated;
}

export function deleteReceiptFromBrowser(email: string, receiptId: string): ReceiptStorageEnvelope {
  const normalizedEmail = sanitizeEmail(email);
  const localStorage = getLocalStorageOrThrow();
  const current = getReceiptsByEmailFromBrowser(normalizedEmail);

  const updated: ReceiptStorageEnvelope = {
    email: normalizedEmail,
    receipts: current.receipts.filter((receipt) => receipt.id !== receiptId)
  };

  localStorage.setItem(storageKey(normalizedEmail), JSON.stringify(updated));
  return updated;
}
