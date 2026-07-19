import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { neon } from '@neondatabase/serverless';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json([], { status: 401 });

    const sql = neon(process.env.DATABASE_URL!);
    const rows = await sql`SELECT * FROM signage_media WHERE user_id = ${session.user.id} ORDER BY created_at DESC`;
    return NextResponse.json(rows);
  } catch (error: any) {
    return NextResponse.json([]);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });

    const body = await req.json();
    const sql = neon(process.env.DATABASE_URL!);

    const rows = await sql`
      INSERT INTO signage_media (name, type, file_name, file_size, duration, mime_type, url, thumbnail_url, width, height, tags, user_id)
      VALUES (${body.name}, ${body.type}, ${body.file_name || body.name}, ${body.file_size || 0}, ${body.duration || 0}, ${body.mime_type || null}, ${body.url}, ${body.thumbnail_url || null}, ${body.width || null}, ${body.height || null}, ${body.tags || null}, ${session.user.id})
      RETURNING *
    `;
    return NextResponse.json(rows[0]);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
