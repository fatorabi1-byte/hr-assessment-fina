import { NextRequest, NextResponse } from 'next/server';
import {
  createTestLink,
  getAllTestLinks,
  deleteTestLink,
} from '@/lib/server-storage';

// POST: Create a new test link
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { candidateName, mobile, jobTitle, orgLevel, education, expiresInHours } = body;

    if (!candidateName?.trim() || !mobile?.trim()) {
      return NextResponse.json(
        { error: 'نام و شماره موبایل الزامی است' },
        { status: 400 }
      );
    }

    const link = await createTestLink({
      candidateName,
      mobile,
      jobTitle,
      orgLevel,
      education,
      expiresInHours: expiresInHours || 72,
    });

    // Build the test URL
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 
      (request.headers.get('x-forwarded-host') 
        ? `https://${request.headers.get('x-forwarded-host')}`
        : 'http://localhost:3000');

    return NextResponse.json({
      success: true,
      link,
      testUrl: `${baseUrl}/test/${link.token}`,
    });
  } catch (error: any) {
    console.error('Create test link error:', error);
    return NextResponse.json(
      { error: error.message || 'خطا در ایجاد لینک آزمون' },
      { status: 500 }
    );
  }
}

// GET: List all test links
export async function GET() {
  try {
    const links = await getAllTestLinks();
    return NextResponse.json({ links });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'خطا در دریافت لینک‌ها' },
      { status: 500 }
    );
  }
}

// DELETE: Remove a test link
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');
    if (!token) {
      return NextResponse.json({ error: 'توکن الزامی است' }, { status: 400 });
    }
    const deleted = await deleteTestLink(token);
    return NextResponse.json({ success: deleted });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'خطا در حذف لینک' },
      { status: 500 }
    );
  }
}
