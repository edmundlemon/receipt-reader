'use client';

import { useState, type FormEvent } from 'react';
import { ReceiptExtraction } from '@/lib/types';
import { ReceiptForm } from '@/components/receipt-form';

export function ReceiptUploader() {
  const [file, setFile] = useState<File | null>(null);
  const [receiptFileName, setReceiptFileName] = useState('');
  const [result, setResult] = useState<ReceiptExtraction | null>(null);
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setResult(null);
    setShowReviewModal(false);

    if (!file) {
      setError('Choose a receipt image or PDF first.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    setReceiptFileName(file.name);
    setIsProcessing(true);

    try {
      const response = await fetch('/api/extract', {
        method: 'POST',
        body: formData
      });
      const data = (await response.json()) as ReceiptExtraction & { error?: string };
      if (!response.ok) {
        throw new Error(data.error || 'Failed to read receipt.');
      }
      setResult(data);
      setShowReviewModal(true);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Failed to read receipt.');
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="space-y-6">
      <form className="rounded-3xl border border-border bg-panel p-6 shadow-soft" onSubmit={handleUpload}>
        <label className="block text-sm font-medium text-foreground" htmlFor="receipt-file">
          Upload receipt
        </label>
        <input
          id="receipt-file"
          type="file"
          accept="image/*,application/pdf"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          className="mt-3 block w-full text-sm text-muted file:mr-4 file:rounded-full file:border-0 file:bg-foreground file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:opacity-90"
        />
        <button
          type="submit"
          disabled={isProcessing}
          className="mt-5 rounded-full bg-accent px-5 py-3 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isProcessing ? 'Extracting...' : 'Extract details'}
        </button>
        {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
      </form>

      {result && showReviewModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-border bg-panel p-6 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">Review extracted receipt</h3>
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="rounded-full border border-border bg-white px-3 py-1 text-sm text-foreground transition hover:border-accent"
              >
                Close
              </button>
            </div>

            <div className="mb-4 rounded-2xl border border-border bg-accentSoft p-4 text-sm text-foreground">
              Review the extracted data below, edit if needed, then save it to the email folder.
            </div>

            <ReceiptForm initial={result} receiptFileName={receiptFileName} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
