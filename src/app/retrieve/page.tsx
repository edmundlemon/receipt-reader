'use client';

import { useState, type FormEvent } from 'react';
import { ReceiptRecord, ReceiptStorageEnvelope } from '@/lib/types';
import { deleteReceiptFromBrowser, getReceiptsByEmailFromBrowser, updateReceiptInBrowser } from '@/lib/browser-storage';
import { normalizeToISODate } from '@/lib/receipt-file-name';

export default function RetrievePage() {
  const [email, setEmail] = useState('');
  const [data, setData] = useState<ReceiptStorageEnvelope | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [month, setMonth] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<ReceiptRecord | null>(null);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    setData(null);

    try {
      const payload = getReceiptsByEmailFromBrowser(email);
      setData(payload);
      if (!payload.receipts.length) {
        setMessage('No receipts found for that email in this browser.');
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not retrieve receipts.');
    } finally {
      setLoading(false);
    }
  }

  function parseReceiptDateToDate(s: string) {
    if (!s) return null;

    // ISO yyyy-mm-dd
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
      const d = new Date(`${s}T00:00:00`);
      return Number.isNaN(d.getTime()) ? null : d;
    }

    // Legacy dd/mm/yyyy
    const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
    if (!m) return null;
    const dd = Number(m[1]);
    const mm = Number(m[2]) - 1;
    let yyyy = Number(m[3]);
    if (m[3].length === 2) {
      yyyy = yyyy > 68 ? 1900 + yyyy : 2000 + yyyy;
    }
    return new Date(yyyy, mm, dd);
  }

  function filterReceiptsByDate(receipts: ReceiptStorageEnvelope['receipts']) {
    if (!receipts) return [];
    if (!startDate && !endDate) return receipts;
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;
    return receipts.filter((r) => {
      const d = parseReceiptDateToDate(r.date);
      if (!d) return false;
      if (start && d < start) return false;
      if (end) {
        // include end day fully by setting to end of day
        const endOfDay = new Date(end);
        endOfDay.setHours(23, 59, 59, 999);
        if (d > endOfDay) return false;
      }
      return true;
    });
  }

  // when user picks a month, auto-fill start and end
  function handleMonthChange(value: string) {
    setMonth(value);
    if (!value) {
      setStartDate('');
      setEndDate('');
      return;
    }
    const [year, mon] = value.split('-').map(Number);
    if (!year || !mon) return;
    const start = new Date(year, mon - 1, 1);
    const end = new Date(year, mon, 0);
    setStartDate(start.toISOString().slice(0, 10));
    setEndDate(end.toISOString().slice(0, 10));
  }

  const filtered = data ? filterReceiptsByDate(data.receipts) : [];

  function startEdit(receipt: ReceiptRecord) {
    setEditingId(receipt.id);
    setEditForm({ ...receipt });
  }

  function cancelEdit() {
    setEditingId(null);
    setEditForm(null);
  }

  function saveEdit() {
    if (!data || !editForm) return;

    const normalizedDate = normalizeToISODate(editForm.date);
    const normalizedRecord: ReceiptRecord = {
      ...editForm,
      date: normalizedDate
    };

    const updatedEnvelope = updateReceiptInBrowser(data.email, normalizedRecord);
    setData(updatedEnvelope);
    setMessage('Record updated in browser storage.');
    cancelEdit();
  }

  function deleteRecord(receiptId: string) {
    if (!data) return;

    if (!window.confirm('Delete this saved record? This action cannot be undone.')) {
      return;
    }

    const updatedEnvelope = deleteReceiptFromBrowser(data.email, receiptId);
    setData(updatedEnvelope);
    if (!updatedEnvelope.receipts.length) {
      setMessage('No receipts found for that email in this browser.');
    } else {
      setMessage('Record deleted from browser storage.');
    }

    if (editingId === receiptId) {
      cancelEdit();
    }
  }

  return (
    <main className="p-8 bg-gray-50 min-h-screen text-gray-900">
      <div className="mx-auto max-w-4xl">
        <header className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase text-gray-500">Retrieve</p>
            <h1 className="text-2xl font-semibold">Look up saved receipts</h1>
          </div>
          <a className="rounded-full border px-3 py-2 text-sm" href="/">
            Back to upload
          </a>
        </header>

        <form className="mb-4 rounded-lg border bg-white p-4" onSubmit={handleSearch}>
          <label className="text-sm font-medium" htmlFor="email-search">
            Email
          </label>
          <div className="mt-3 flex gap-3">
            <input
              id="email-search"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="flex-1 rounded px-3 py-2 border"
              placeholder="name@example.com"
            />
            <button className="rounded-full bg-black px-4 py-2 text-white text-sm" disabled={loading} type="submit">
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
          {message ? <p className="mt-3 text-sm text-gray-600">{message}</p> : null}
          <p className="mt-2 text-xs text-gray-500">This page reads from browser local storage only, not cloud storage.</p>
        </form>

        {data ? (
          <>
            <div className="mb-4 rounded-lg border bg-white p-3">
              <div className="flex flex-wrap gap-4 items-center">
                <label className="text-sm text-gray-600">Month</label>
                <input type="month" value={month} onChange={(e) => handleMonthChange(e.target.value)} className="border rounded px-2 py-1" />

                <label className="text-sm text-gray-600">From</label>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="border rounded px-2 py-1" />

                <label className="text-sm text-gray-600">To</label>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="border rounded px-2 py-1" />
              </div>
            </div>

            {filtered.length ? (
              <div className="space-y-4">
                {filtered.map((receipt) => (
                  <article key={receipt.id} className="rounded-lg border bg-white p-4">
                    <div className="flex justify-between items-center">
                      <h2 className="text-lg font-medium">{receipt.merchantName || 'Unnamed merchant'}</h2>
                      <span className="text-sm text-gray-500">{new Date(receipt.createdAt).toLocaleString()}</span>
                    </div>

                    {editingId === receipt.id && editForm ? (
                      <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <label className="text-xs text-gray-500" htmlFor={`merchant-${receipt.id}`}>Merchant</label>
                          <input
                            id={`merchant-${receipt.id}`}
                            className="mt-1 w-full rounded border px-2 py-1"
                            value={editForm.merchantName}
                            onChange={(e) => setEditForm((current) => (current ? { ...current, merchantName: e.target.value } : current))}
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500" htmlFor={`date-${receipt.id}`}>Date</label>
                          <input
                            id={`date-${receipt.id}`}
                            type="date"
                            className="mt-1 w-full rounded border px-2 py-1"
                            value={editForm.date}
                            onChange={(e) => setEditForm((current) => (current ? { ...current, date: e.target.value } : current))}
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500" htmlFor={`currency-${receipt.id}`}>Currency</label>
                          <input
                            id={`currency-${receipt.id}`}
                            className="mt-1 w-full rounded border px-2 py-1"
                            value={editForm.currency}
                            onChange={(e) => setEditForm((current) => (current ? { ...current, currency: e.target.value } : current))}
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500" htmlFor={`total-${receipt.id}`}>Grand Total</label>
                          <input
                            id={`total-${receipt.id}`}
                            className="mt-1 w-full rounded border px-2 py-1"
                            value={editForm.grandTotal}
                            onChange={(e) => setEditForm((current) => (current ? { ...current, grandTotal: e.target.value } : current))}
                          />
                        </div>

                        <div className="col-span-2 mt-2 flex gap-2">
                          <button type="button" onClick={saveEdit} className="rounded bg-black px-3 py-2 text-sm text-white">
                            Save changes
                          </button>
                          <button type="button" onClick={cancelEdit} className="rounded border px-3 py-2 text-sm">
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <div className="text-xs text-gray-500">Date</div>
                          <div className="font-medium">{receipt.date}</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500">Currency</div>
                          <div className="font-medium">{receipt.currency}</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500">Grand Total</div>
                          <div className="font-medium">{receipt.grandTotal}</div>
                        </div>
                        <div />
                      </div>
                    )}

                    {editingId !== receipt.id ? (
                      <div className="mt-3 flex gap-2">
                        <button type="button" onClick={() => startEdit(receipt)} className="rounded border px-3 py-2 text-sm">
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteRecord(receipt.id)}
                          className="rounded border border-red-300 px-3 py-2 text-sm text-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-600">No receipts match the selected dates.</p>
            )}
          </>
        ) : null}
      </div>
    </main>
  );
}
