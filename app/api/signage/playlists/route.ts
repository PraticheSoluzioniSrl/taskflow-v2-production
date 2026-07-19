import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { neon } from '@neondatabase/serverless';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json([], { status: 401 });
    const sql = neon(process.env.DATABASE_URL!);
    const rows = await sql`SELECT * FROM signage_playlists WHERE user_id = ${session.user.id} ORDER BY created_at DESC`;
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
      INSERT INTO signage_playlists (name, description, is_dynamic, filter_tags, user_id)
      VALUES (${body.name}, ${body.description || null}, ${body.is_dynamic || false}, ${body.filter_tags || null}, ${session.user.id})
      RETURNING *`;
    return NextResponse.json(rows[0]);
  } catch (error: any) { return NextResponse.json({ error: error.message }, { status: 500 }); }
}
