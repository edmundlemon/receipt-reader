# Receipt Reader

A minimalist Next.js app that lets users upload a receipt, extracts key fields with Gemini Flash 3.5 Lite, lets them review and edit the result, and saves JSON records grouped by email.

## Features

- Upload receipt images or PDFs
- Extract merchant name, date, currency, and grand total with Gemini
- Review and edit extracted details before saving
- Store records in email-based JSON folders
- Retrieve saved receipts by email
- Ready for Vercel deployment

## Setup

1. Create a `.env` file in the root folder.
2. cd into the project's root folder.
3. Create and configure the following 2 items in your  `.env` file:
   1. `GEMINI_API_KEY=<your gemini api key>` **WARNING** DO NOT LEAK YOUR API KEY!
   2. `RECEIPT_STORAGE_DIR=./receipt-data`
5. Run `npm install`
6. Run `npm run dev`

## Storage

By default, records are saved under `receipt-data/<email>/receipts.json` in local development. The app creates the email folder automatically when it does not exist.

On Vercel, the filesystem is not a durable database. The app falls back to `/tmp/receipt-data` there so it can run, but those files are temporary and can be cleared between deploys or cold starts. For persistent production storage, switch the storage layer to Vercel KV, a database, or blob storage.

## Model used in this project

Gemini Flash 3.5 Lite

## Prompt used to extract receipt data

'First validate whether the uploaded document is a real receipt. Return only valid JSON with keys isReceipt, merchantName, date, currency, grandTotal. Use ISO-8601 date (yyyy-mm-dd) if possible. If it is not a receipt, return {"isReceipt": false, "merchantName": "", "date": "", "currency": "", "grandTotal": ""}. If a field is missing for a real receipt, return an empty string for that field.'
