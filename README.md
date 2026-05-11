# Receipt Reader

A minimalist Next.js app that lets users upload a receipt, extracts key fields with Gemini Flash 1.5, lets them review and edit the result, and saves JSON records grouped by email.

## Features

- Upload receipt images or PDFs
- Extract merchant name, date, currency, and grand total with Gemini
- Review and edit extracted details before saving
- Store records in email-based JSON folders
- Retrieve saved receipts by email
- Ready for Vercel deployment

## Setup

1. Copy `.env.example` to `.env.local`
2. Set `GEMINI_API_KEY`
3. Run `npm install`
4. Run `npm run dev`

## Storage

By default, records are saved under `receipt-data/<email>/receipts.json` in local development. The app creates the email folder automatically when it does not exist.

## Vercel note

The app is deployable to Vercel as a Next.js project. The filesystem-backed storage is intended for local development; for durable production persistence on Vercel, connect the storage adapter to a persistent backend.
