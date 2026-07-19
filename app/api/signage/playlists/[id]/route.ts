import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { neon } from '@neondatabase/serverless';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });
    const body = await req.json();
    const sql = neon(process.env.DATABASE_URL!);
    const rows = await sql`
      UPDATE signage_playlists
      SET name = COALESCE(${body.name ?? null}, name),
          description = COALESCE(${body.description ?? null}, description),
          is_dynamic = COALESCE(${body.is_dynamic ?? null}, is_dynamic),
          filter_tags = COALESCE(${body.filter_tags ?? null}, filter_tags),
          updated_at = NOW()
      WHERE id = ${params.id} AND user_id = ${session.user.id}
      RETURNING *`;
    return NextResponse.json(rows[0] || {});
  } catch (error: any) { return NextResponse.json({ error: error.message }, { status: 500 }); }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });
    const sql = neon(process.env.DATABASE_URL!);
    await sql`DELETE FROM signage_playlists WHERE id = ${params.id} AND user_id = ${session.user.id}`;
    return NextResponse.json({ success: true });
  } catch (error: any) { return NextResponse.json({ error: error.message }, { status: 500 }); }
}
