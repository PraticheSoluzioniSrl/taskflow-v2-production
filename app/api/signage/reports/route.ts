import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { neon } from '@neondatabase/serverless';

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ entries: [], stats: {} }, { status: 401 });

    const sql = neon(process.env.DATABASE_URL!);
    const { searchParams } = new URL(req.url);
    const from = searchParams.get('from') || new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0];
    const to = searchParams.get('to') || new Date().toISOString().split('T')[0];

    // Fetch proof of play entries
    const entries = await sql`
      SELECT p.*,
        d.name as display_name,
        l.name as layout_name,
        m.name as media_name
      FROM signage_proof_of_play p
      LEFT JOIN signage_displays d ON p.display_id = d.id
      LEFT JOIN signage_layouts l ON p.layout_id = l.id
      LEFT JOIN signage_media m ON p.media_id = m.id
      WHERE d.user_id = ${session.user.id}
        AND p.start_time >= ${from}::date
        AND p.start_time <= (${to}::date + interval '1 day')
      ORDER BY p.start_time DESC
      LIMIT 100
    `.catch(() => []);

    // Fetch stats
    const statsRes = await sql`
      SELECT
        COALESCE(SUM(count), 0)::int as total_plays,
        COALESCE(SUM(duration), 0)::int as total_duration,
        COUNT(DISTINCT display_id)::int as unique_displays,
        COUNT(DISTINCT layout_id)::int as unique_layouts,
        COALESCE(SUM(CASE WHEN DATE(start_time) = CURRENT_DATE THEN count ELSE 0 END), 0)::int as plays_today
      FROM signage_proof_of_play p
      JOIN signage_displays d ON p.display_id = d.id
      WHERE d.user_id = ${session.user.id}
        AND p.start_time >= ${from}::date
        AND p.start_time <= (${to}::date + interval '1 day')
    `.catch(() => [{ total_plays: 0, total_duration: 0, unique_displays: 0, unique_layouts: 0, plays_today: 0 }]);

    return NextResponse.json({
      entries,
      stats: statsRes[0] || { total_plays: 0, total_duration: 0, unique_displays: 0, unique_layouts: 0, plays_today: 0 },
    });
  } catch (error: any) {
    return NextResponse.json({
      entries: [],
      stats: { total_plays: 0, total_duration: 0, unique_displays: 0, unique_layouts: 0, plays_today: 0 },
    });
  }
}
