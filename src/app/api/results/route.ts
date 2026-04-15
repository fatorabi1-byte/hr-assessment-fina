import { NextResponse } from 'next/server';
import { getAllResults, getResultsSummary } from '@/lib/server-storage';

// GET: Get all test results (for admin dashboard)
export async function GET() {
  try {
    const results = await getAllResults();
    const summary = await getResultsSummary();
    return NextResponse.json({ results, summary });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'خطا در دریافت نتایج' },
      { status: 500 }
    );
  }
}
