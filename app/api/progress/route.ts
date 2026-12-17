import { NextRequest, NextResponse } from 'next/server';
import { database, sessionUser } from '@/lib/site-backend';

type Course = 'backend' | 'frontend';
type Progress = { _id: string; frontend?: string[]; backend?: string[] };
const lessons: Record<Course, ReadonlySet<string>> = {
  frontend: new Set(['fe1', 'fe2', 'fe3', 'fe4', 'fe5', 'fe6']),
  backend: new Set(['be1', 'be2', 'be3', 'be4', 'be5', 'be6']),
};
const cookieName = 'domain_session_semebl_net';
const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

export async function GET(request: NextRequest) {
  try {
    const user = await sessionUser(request.cookies.get(cookieName)?.value);
    if (!user) return json({ error: 'Sign in to view your progress.' }, 401);
    const progress = await (await database()).collection<Progress>('course_progress').findOne({ _id: user.id });
    return json({ frontend: progress?.frontend || [], backend: progress?.backend || [] });
  } catch {
    return json({ error: 'Course progress is temporarily unavailable.' }, 503);
  }
}

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get('origin');
    if (origin && new URL(origin).host !== (request.headers.get('host') || request.nextUrl.host)) {
      return json({ error: 'Origin rejected.' }, 403);
    }
    const user = await sessionUser(request.cookies.get(cookieName)?.value);
    if (!user) return json({ error: 'Sign in to save your progress.' }, 401);
    const data = await request.json().catch(() => null);
    const course = data?.course;
    const lesson = data?.lesson;
    if ((course !== 'frontend' && course !== 'backend') || typeof lesson !== 'string' || !lessons[course as Course].has(lesson)) {
      return json({ error: 'Invalid lesson.' }, 400);
    }
    const result = await (await database()).collection<Progress>('course_progress').findOneAndUpdate(
      { _id: user.id }, { $addToSet: { [course]: lesson } }, { upsert: true, returnDocument: 'after' },
    );
    return json({ frontend: result?.frontend || [], backend: result?.backend || [] });
  } catch {
    return json({ error: 'Could not save course progress.' }, 503);
  }
}
