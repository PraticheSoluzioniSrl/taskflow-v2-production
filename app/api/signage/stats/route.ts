import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { neon } from '@neondatabase/serverless';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ stats: { displays: { total: 0, online: 0, offline: 0 }, layouts: { total: 0, published: 0, draft: 0 }, media: { total: 0, totalSize: 0 }, campaigns: { total: 0, active: 0 }, schedules: { total: 0, today: 0 } } }, { status: 401 });

    const sql = neon(process.env.DATABASE_URL!);
    const userId = session.user.id;

    const [displaysRes, layoutsRes, mediaRes, campaignsRes, schedulesRes] = await Promise.all([
      sql`SELECT COUNT(*)::int as total, COUNT(*) FILTER (WHERE status = 'online')::int as online, COUNT(*) FILTER (WHERE status = 'offline')::int as offline FROM signage_displays WHERE user_id = ${userId}`.catch(() => [{ total: 0, online: 0, offline: 0 }]),
      sql`SELECT COUNT(*)::int as total, COUNT(*) FILTER (WHERE status = 'published')::int as published, COUNT(*) FILTER (WHERE status = 'draft')::int as draft FROM signage_layouts WHERE user_id = ${userId}`.catch(() => [{ total: 0, published: 0, draft: 0 }]),
      sql`SELECT COUNT(*)::int as total, COALESCE(SUM(file_size), 0)::bigint as total_size FROM signage_media WHERE user_id = ${userId}`.catch(() => [{ total: 0, total_size: 0 }]),
      sql`SELECT COUNT(*)::int as total, COUNT(*) FILTER (WHERE status = 'active')::int as active FROM signage_campaigns WHERE user_id = ${userId}`.catch(() => [{ total: 0, active: 0 }]),
      sql`SELECT COUNT(*)::int as total, COUNT(*) FILTER (WHERE DATE(start_date) = CURRENT_DATE)::int as today FROM signage_schedules WHERE user_id = ${userId}`.catch(() => [{ total: 0, today: 0 }]),
    ]);

    return NextResponse.json({
      stats: {
        displays: displaysRes[0],
        layouts: layoutsRes[0],
        media: { total: mediaRes[0].total, totalSize: Number(mediaRes[0].total_size) },
        campaigns: campaignsRes[0],
        schedules: schedulesRes[0],
      },
    });
  } catch {
    return NextResponse.json({ stats: { displays: { total: 0, online: 0, offline: 0 }, layouts: { total: 0, published: 0, draft: 0 }, media: { total: 0, totalSize: 0 }, campaigns: { total: 0, active: 0 }, schedules: { total: 0, today: 0 } } });
  }
}
