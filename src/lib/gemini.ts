import { ReceiptExtraction } from '@/lib/types';

const GEMINI_MODEL = 'gemini-3.1-flash-lite';

function cleanJsonResponse(text: string) {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```json\s*([\s\S]*?)```/i);
  if (fenced?.[1]) {
    return fenced[1].trim();
  }

  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }

  return trimmed;
}

export async function extractReceiptDetails(file: File): Promise<ReceiptExtraction> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set.');
  }

  const base64 = Buffer.from(await file.arrayBuffer()).toString('base64');
  const mimeType = file.type || 'application/octet-stream';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: 'First validate whether the uploaded document is a real receipt. Return only valid JSON with keys isReceipt, merchantName, date, currency, grandTotal. Use ISO-8601 date (yyyy-mm-dd) if possible. If it is not a receipt, return {"isReceipt": false, "merchantName": "", "date": "", "currency": "", "grandTotal": ""}. If a field is missing for a real receipt, return an empty string for that field.'
            },
            {
              inline_data: {
                mime_type: mimeType,
                data: base64
              }
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0,
        responseMimeType: 'application/json'
      }
    })
  });

  if (!response.ok) {
    throw new Error(`Gemini request failed with status ${response.status}.`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || '').join('') || '';
  if (!text) {
    throw new Error('Gemini did not return any extracted text.');
  }

  const parsed = JSON.parse(cleanJsonResponse(text)) as Partial<ReceiptExtraction> & {
    isReceipt?: boolean;
  };

  if (parsed.isReceipt === false) {
    throw new Error('No receipt detected.');
  }

  return {
    merchantName: parsed.merchantName?.toString() ?? '',
    date: parsed.date?.toString() ?? '',
    currency: parsed.currency?.toString() ?? 'RM',
    grandTotal: parsed.grandTotal?.toString() ?? ''
  };
}
