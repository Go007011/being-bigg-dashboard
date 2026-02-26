import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

// Pass-through proxy (runs on every request)
export default function proxy(_req: NextRequest) {
  return NextResponse.next();
}
