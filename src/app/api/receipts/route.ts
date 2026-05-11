import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { getReceiptsByEmail, saveReceiptRecord } from '@/lib/storage';
import { ReceiptRecord } from '@/lib/types';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email ?? '').trim().toLowerCase();

    if (!email) {
      return NextResponse.json({ error: 'Email is required.' }, { status: 400 });
    }

    const record: ReceiptRecord = {
      id: randomUUID(),
      email,
      receiptFileName: String(body.receiptFileName ?? 'receipt'),
      merchantName: String(body.merchantName ?? ''),
      date: String(body.date ?? ''),
      currency: String(body.currency ?? ''),
      grandTotal: String(body.grandTotal ?? ''),
      createdAt: new Date().toISOString()
    };

    const envelope = await saveReceiptRecord(record);
    return NextResponse.json({ ok: true, receipt: record, envelope });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to save receipt.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const email = url.searchParams.get('email')?.trim().toLowerCase();

    if (!email) {
      return NextResponse.json({ error: 'Email query parameter is required.' }, { status: 400 });
    }

    const envelope = await getReceiptsByEmail(email);
    return NextResponse.json(envelope);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to retrieve receipts.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
