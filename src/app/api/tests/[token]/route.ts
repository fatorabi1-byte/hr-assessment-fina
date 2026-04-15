import { NextRequest, NextResponse } from 'next/server';
import {
  getTestLinkByToken,
  updateTestLinkStatus,
  saveTestResult,
  getResultByToken,
} from '@/lib/server-storage';

// GET: Get test link info or result by token
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;

    // Check if there's a completed result
    const result = await getResultByToken(token);
    if (result) {
      return NextResponse.json({ type: 'result', data: result });
    }

    // Otherwise return the link info
    const link = await getTestLinkByToken(token);
    if (!link) {
      return NextResponse.json({ error: 'لینک آزمون یافت نشد' }, { status: 404 });
    }

    // Check expiration
    if (link.expiresAt) {
      const now = new Date();
      const expires = new Date(link.expiresAt);
      if (now > expires && link.status !== 'completed') {
        await updateTestLinkStatus(token, 'expired');
        return NextResponse.json({ error: 'لینک آزمون منقضی شده است' }, { status: 410 });
      }
    }

    return NextResponse.json({ type: 'link', data: link });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'خطا در دریافت اطلاعات آزمون' },
      { status: 500 }
    );
  }
}

// PUT: Update test link status (e.g., in_progress)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const body = await request.json();
    const { status } = body;

    const validStatuses = ['waiting', 'in_progress', 'completed', 'expired'];
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json({ error: 'وضعیت نامعتبر' }, { status: 400 });
    }

    const link = await updateTestLinkStatus(token, status);
    if (!link) {
      return NextResponse.json({ error: 'لینک یافت نشد' }, { status: 404 });
    }

    return NextResponse.json({ success: true, link });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'خطا در بروزرسانی وضعیت' },
      { status: 500 }
    );
  }
}

// POST: Submit test result
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const body = await request.json();
    const { answers, candidateName, mobile, durationSeconds } = body;

    if (!answers || typeof answers !== 'object') {
      return NextResponse.json({ error: 'پاسخ‌ها نامعتبر است' }, { status: 400 });
    }

    // Verify the link exists
    const link = await getTestLinkByToken(token);
    if (!link) {
      return NextResponse.json({ error: 'لینک آزمون یافت نشد' }, { status: 404 });
    }

    // Calculate scores using the same logic as ResultsView
    const { questions } = await import('@/data/questions');
    const categories = ['IQ', 'EQ', 'DISC', 'MBTI'] as const;

    const scoreDetails: Record<string, { score: number; correct: number; wrong: number; unanswered: number }> = {};
    for (const cat of categories) {
      const catQuestions = questions.filter((q: any) => q.category === cat);
      let correct = 0;
      let wrong = 0;
      let unanswered = 0;
      const total = catQuestions.length;
      catQuestions.forEach((q: any) => {
        const selectedAnswer = answers[q.id];
        if (selectedAnswer === undefined) {
          // سوال بی‌جواب = کمترین نمره (صفر)
          unanswered++;
        } else if (selectedAnswer === q.correctAnswer) {
          correct++;
        } else {
          // پاسخ اشتباه = کمترین نمره (صفر)
          wrong++;
        }
      });
      if (total === 0) { scoreDetails[cat] = { score: 0, correct: 0, wrong: 0, unanswered: 0 }; continue; }
      const score = Math.min(100, Math.round((correct / total) * 100));
      scoreDetails[cat] = { score, correct, wrong, unanswered };
    }

    const overallScore = Math.round(
      (scoreDetails.IQ.score + scoreDetails.EQ.score + scoreDetails.DISC.score + scoreDetails.MBTI.score) / 4
    );

    const result = {
      token,
      candidateName: candidateName || link.candidateName,
      mobile: mobile || link.mobile,
      answers,
      scores: {
        IQ: scoreDetails.IQ.score,
        EQ: scoreDetails.EQ.score,
        DISC: scoreDetails.DISC.score,
        MBTI: scoreDetails.MBTI.score,
      },
      scoreDetails,
      overallScore,
      completedAt: new Date().toISOString(),
      durationSeconds: durationSeconds || 0,
    };

    await saveTestResult(result);

    return NextResponse.json({ success: true, result });
  } catch (error: any) {
    console.error('Submit result error:', error);
    return NextResponse.json(
      { error: error.message || 'خطا در ذخیره نتایج' },
      { status: 500 }
    );
  }
}
