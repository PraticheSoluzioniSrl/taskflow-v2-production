import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { neon } from '@neondatabase/serverless';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });

    const sql = neon(process.env.DATABASE_URL!);
    const rows = await sql`SELECT * FROM signage_layouts WHERE id = ${params.id} AND user_id = ${session.user.id}`;
    if (rows.length === 0) return NextResponse.json({ error: 'Non trovato' }, { status: 404 });
    return NextResponse.json(rows[0]);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });

    const body = await req.json();
    const sql = neon(process.env.DATABASE_URL!);

    const rows = await sql`
      UPDATE signage_layouts
      SET name = COALESCE(${body.name ?? null}, name),
          description = COALESCE(${body.description ?? null}, description),
          width = COALESCE(${body.width ?? null}, width),
          height = COALESCE(${body.height ?? null}, height),
          background_color = COALESCE(${body.background_color ?? null}, background_color),
          status = COALESCE(${body.status ?? null}, status),
          duration = COALESCE(${body.duration ?? null}, duration),
          tags = COALESCE(${body.tags ?? null}, tags),
          updated_at = NOW()
      WHERE id = ${params.id} AND user_id = ${session.user.id}
      RETURNING *
    `;
    return NextResponse.json(rows[0] || {});
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });

    const sql = neon(process.env.DATABASE_URL!);
    await sql`DELETE FROM signage_layouts WHERE id = ${params.id} AND user_id = ${session.user.id}`;
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
