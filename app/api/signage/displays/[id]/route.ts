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
      UPDATE signage_displays
      SET name = COALESCE(${body.name ?? null}, name),
          description = COALESCE(${body.description ?? null}, description),
          screen_width = COALESCE(${body.screen_width ?? null}, screen_width),
          screen_height = COALESCE(${body.screen_height ?? null}, screen_height),
          orientation = COALESCE(${body.orientation ?? null}, orientation),
          ip_address = COALESCE(${body.ip_address ?? null}, ip_address),
          mac_address = COALESCE(${body.mac_address ?? null}, mac_address),
          status = COALESCE(${body.status ?? null}, status),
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
    await sql`DELETE FROM signage_displays WHERE id = ${params.id} AND user_id = ${session.user.id}`;
    return NextResponse.json({ success: true });
  } catch (error: any) { return NextResponse.json({ error: error.message }, { status: 500 }); }
}
