import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { neon } from '@neondatabase/serverless';

export async function DELETE(req: NextRequest, { params }: { params: { id: string; regionId: string; widgetId: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });

    const sql = neon(process.env.DATABASE_URL!);
    await sql`DELETE FROM signage_widgets WHERE id = ${params.widgetId} AND region_id = ${params.regionId}`;
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string; regionId: string; widgetId: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });

    const body = await req.json();
    const sql = neon(process.env.DATABASE_URL!);

    const rows = await sql`
      UPDATE signage_widgets
      SET type = COALESCE(${body.type ?? null}, type),
          name = COALESCE(${body.name ?? null}, name),
          duration = COALESCE(${body.duration ?? null}, duration),
          "order" = COALESCE(${body.order ?? null}, "order"),
          config = COALESCE(${body.config ?? null}, config),
          media_id = COALESCE(${body.media_id ?? null}, media_id)
      WHERE id = ${params.widgetId} AND region_id = ${params.regionId}
      RETURNING *
    `;
    return NextResponse.json(rows[0] || {});
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
