'use client';

import { useState, type FormEvent } from 'react';
import { ReceiptExtraction, ReceiptRecord } from '@/lib/types';
import { saveReceiptToBrowser } from '@/lib/browser-storage';

type Props = {
  initial: ReceiptExtraction;
  receiptFileName: string;
};

export function ReceiptForm({ initial, receiptFileName }: Props) {
  const [email, setEmail] = useState('');
  const [form, setForm] = useState(initial);
  const [message, setMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  function normalizeToISODate(raw: string) {
    if (!raw) return '';

    // Already ISO date
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      return raw;
    }

    // Try parsing generic date strings (e.g. full ISO timestamp)
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }

    // Support legacy dd/mm/yyyy or dd-mm-yyyy inputs
    const legacy = raw.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
    if (legacy) {
      const dd = legacy[1].padStart(2, '0');
      const mm = legacy[2].padStart(2, '0');
      let yyyy = legacy[3];
      if (yyyy.length === 2) {
        yyyy = Number(yyyy) > 68 ? `19${yyyy}` : `20${yyyy}`;
      }
      return `${yyyy}-${mm}-${dd}`;
    }

    return '';
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setMessage('');

    // create a filename-safe merchant string
    function sanitizeForFile(name: string) {
      return name
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '_')
        .replace(/[^a-z0-9_\-]/g, '')
        .slice(0, 100);
    }

      const isoDate = normalizeToISODate(String(form.date ?? ''));
      const filenameDatePart = isoDate;
    const merchantPart = sanitizeForFile(String(form.merchantName ?? 'receipt'));
    const origExtMatch = String(receiptFileName ?? '').match(/\.([a-zA-Z0-9]+)$/);
    const ext = origExtMatch ? `.${origExtMatch[1]}` : '.pdf';
    const computedFileName = [filenameDatePart, merchantPart].filter(Boolean).join('_') + ext;
    try {
      const normalizedEmail = email.trim().toLowerCase();
      if (!normalizedEmail) {
        throw new Error('Email is required.');
      }

      const id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`;
      const record: ReceiptRecord = {
        id,
        email: normalizedEmail,
        receiptFileName: computedFileName,
        merchantName: String(form.merchantName ?? ''),
        date: isoDate,
        currency: String(form.currency ?? ''),
        grandTotal: String(form.grandTotal ?? ''),
        createdAt: new Date().toISOString()
      };

      saveReceiptToBrowser(record);
      setMessage('Receipt saved to your browser storage (not cloud).');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to save receipt.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="space-y-5 rounded-3xl border border-border bg-panel p-6 shadow-soft" onSubmit={handleSubmit}>
      <div>
        <label className="text-sm font-medium text-foreground" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-2 w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm outline-none transition focus:border-accent"
          placeholder="name@example.com"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {[
          ['merchantName', 'Merchant name'],
          ['date', 'Date'],
          ['currency', 'Currency'],
          ['grandTotal', 'Grand total']
        ].map(([key, label]) => (
          <div key={key}>
            <label className="text-sm font-medium text-foreground" htmlFor={key}>
              {label}
            </label>
            <input
              id={key}
              type={key === 'date' ? 'date' : 'text'}
              value={form[key as keyof ReceiptExtraction]}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  [key]: event.target.value
                }))
              }
              className="mt-2 w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm outline-none transition focus:border-accent"
            />
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-full bg-foreground px-5 py-3 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? 'Saving...' : 'Save receipt'}
        </button>
        {message ? <p className="text-sm text-muted">{message}</p> : null}
      </div>
      <p className="text-xs text-muted">Data is stored in this browser only, not in cloud storage.</p>
    </form>
  );
}
