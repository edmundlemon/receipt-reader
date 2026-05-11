'use client';

import { useState, type FormEvent } from 'react';
import { ReceiptExtraction, ReceiptRecord } from '@/lib/types';
import { saveReceiptToBrowser } from '@/lib/browser-storage';
import { normalizeToISODate } from '@/lib/receipt-file-name';

type Props = {
  initial: ReceiptExtraction;
};

export function ReceiptForm({ initial }: Props) {
  const [email, setEmail] = useState('');
  const [form, setForm] = useState(initial);
  const [message, setMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setMessage('');

    const isoDate = normalizeToISODate(String(form.date ?? ''));
    try {
      const normalizedEmail = email.trim().toLowerCase();
      if (!normalizedEmail) {
        throw new Error('Email is required.');
      }

      const id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`;
      const record: ReceiptRecord = {
        id,
        email: normalizedEmail,
        merchantName: String(form.merchantName ?? ''),
        date: isoDate,
        currency: String(form.currency ?? ''),
        grandTotal: String(form.grandTotal ?? ''),
        createdAt: new Date().toISOString()
      };

      saveReceiptToBrowser(record);
      setMessage('Receipt saved to your browser storage (not cloud).');
      setHasSaved(true);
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
          onChange={(event) => {
            setEmail(event.target.value);
            setHasSaved(false);
          }}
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
                {
                  setForm((current) => ({
                    ...current,
                    [key]: event.target.value
                  }));
                  setHasSaved(false);
                }
              }
              className="mt-2 w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm outline-none transition focus:border-accent"
            />
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isSaving || hasSaved}
          className="rounded-full bg-foreground px-5 py-3 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? 'Saving...' : hasSaved ? 'Saved' : 'Save receipt'}
        </button>
        {message ? <p className="text-sm text-muted">{message}</p> : null}
      </div>
      <p className="text-xs text-muted">Data is stored in this browser only, not in cloud storage.</p>
    </form>
  );
}
