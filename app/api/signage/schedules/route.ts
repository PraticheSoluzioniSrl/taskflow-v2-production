import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { neon } from '@neondatabase/serverless';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json([], { status: 401 });
    const sql = neon(process.env.DATABASE_URL!);
    const rows = await sql`SELECT * FROM signage_schedules WHERE user_id = ${session.user.id} ORDER BY start_date ASC`;
    return NextResponse.json(rows);
  } catch { return NextResponse.json([]); }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });
    const body = await req.json();
    const sql = neon(process.env.DATABASE_URL!);
    const rows = await sql`
      INSERT INTO signage_schedules (name, event_type, layout_id, campaign_id, display_id, start_date, end_date, recurrence_type, priority, is_priority, user_id)
      VALUES (${body.name}, ${body.event_type || 'layout'}, ${body.layout_id || null}, ${body.campaign_id || null}, ${body.display_id || null}, ${body.start_date}, ${body.end_date || null}, ${body.recurrence_type || 'none'}, ${body.priority || 0}, ${body.is_priority || false}, ${session.user.id})
      RETURNING *`;
    return NextResponse.json(rows[0]);
  } catch (error: any) { return NextResponse.json({ error: error.message }, { status: 500 }); }
}
