import { promises as fs } from 'fs';
import path from 'path';
import { ReceiptRecord, ReceiptStorageEnvelope } from '@/lib/types';

const STORAGE_ROOT = process.env.RECEIPT_STORAGE_DIR ?? path.join(process.cwd(), 'receipt-data');

function sanitizeEmail(email: string) {
  return email.trim().toLowerCase().replace(/[<>:"/\\|?*\x00-\x1F]/g, '_');
}

function storageFilePath(email: string) {
  return path.join(STORAGE_ROOT, sanitizeEmail(email), 'receipts.json');
}

async function readEnvelope(email: string): Promise<ReceiptStorageEnvelope> {
  const filePath = storageFilePath(email);
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw) as ReceiptStorageEnvelope;
    return {
      email: parsed.email,
      receipts: Array.isArray(parsed.receipts) ? parsed.receipts : []
    };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return { email, receipts: [] };
    }
    throw error;
  }
}

export async function saveReceiptRecord(record: ReceiptRecord) {
  const email = record.email.trim().toLowerCase();
  const envelope = await readEnvelope(email);
  const updated: ReceiptStorageEnvelope = {
    email,
    receipts: [record, ...envelope.receipts]
  };

  const filePath = storageFilePath(email);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(updated, null, 2), 'utf8');
  return updated;
}

export async function getReceiptsByEmail(email: string) {
  return readEnvelope(email.trim().toLowerCase());
}
