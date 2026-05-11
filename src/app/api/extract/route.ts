import { NextResponse } from 'next/server';
import { extractReceiptDetails } from '@/lib/gemini';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'A receipt file is required.' }, { status: 400 });
    }

    const result = await extractReceiptDetails(file);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to extract receipt details.';
    const status = message === 'No receipt detected.' ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
