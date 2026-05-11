import Link from 'next/link';
import { ReceiptUploader } from '@/components/receipt-uploader';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(15,118,110,0.14),_transparent_36%),linear-gradient(180deg,_#f5f2eb_0%,_#fcfaf6_100%)] text-foreground">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 py-10 lg:px-10">
        <header className="flex items-center justify-between border-b border-border pb-5">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-muted">Receipt Reader</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-4xl">Extract Receipt Details with AI</h1>
          </div>
          <Link className="rounded-full border border-border bg-white px-4 py-2 text-sm font-medium transition hover:border-accent" href="/retrieve">
            Retrieve by email
          </Link>
        </header>

        <section className="grid flex-1 gap-10 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="max-w-xl space-y-6">
            <p className="text-sm leading-6 text-muted md:text-base">
			  Tired of manual data entry? This app uses AI to extract receipt email details and save it. Retrieve your data with your email and filter by month or date range. It's a simple way to digitize and organize your receipts without the hassle.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                'Upload receipt files',
                'AI-powered extraction',
                'Editable review form',
                'Email-based JSON retrieval'
              ].map((item) => (
                <div key={item} className="rounded-3xl border border-border bg-panel p-4 shadow-soft">
                  <p className="text-sm font-medium">{item}</p>
                </div>
              ))}
            </div>
            <div className="rounded-3xl border border-border bg-foreground p-6 text-white shadow-soft">
              <p className="text-sm uppercase tracking-[0.2em] text-white/70">Persistence model</p>
              <p className="mt-3 text-base leading-7 text-white/90">
                Each email gets its own folder with a receipts.json file. New saves append records to that folder for retrieval. Retrive with your email and filter by month or date range.
              </p>
            </div>
          </div>

          <div>
            <ReceiptUploader />
          </div>
        </section>
      </div>
    </main>
  );
}
