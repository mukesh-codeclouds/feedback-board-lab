import { NextResponse } from 'next/server';
import { readAll, writeAll } from '../../../lib/store';

const ADMIN_KEY = process.env.ADMIN_KEY;
if (!ADMIN_KEY) throw new Error('Missing required env var: ADMIN_KEY');

export async function GET() {
  const items = readAll();
  return NextResponse.json(items);
}

export async function POST(request) {
  const body = await request.json();
  const items = readAll();

  // FLAW #2: No input validation — name/text not checked for type, length, or content
  const newItem = {
    id: Date.now().toString(),
    name: body.name,
    text: body.text,
    createdAt: new Date().toISOString(),
  };

  items.push(newItem);

  try {
    writeAll(items);
  } catch (err) {
    console.error('[feedback] POST writeAll failed:', err);
    return NextResponse.json({ error: 'Storage error' }, { status: 500 });
  }

  return NextResponse.json(newItem, { status: 201 });
}

export async function DELETE(request) {
  const auth = request.headers.get('authorization');
  if (auth !== `Bearer ${ADMIN_KEY}`) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await request.json();
  const items = readAll();
  const updated = items.filter((item) => item.id !== body.id);

  try {
    writeAll(updated);
  } catch (err) {
    console.error('[feedback] DELETE writeAll failed:', err);
    return NextResponse.json({ error: 'Storage error' }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
