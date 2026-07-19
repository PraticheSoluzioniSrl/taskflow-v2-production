import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { neon } from '@neondatabase/serverless';

export async function PATCH(req: NextRequest, { params }: { params: { id: string; regionId: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });

    const body = await req.json();
    const sql = neon(process.env.DATABASE_URL!);

    const rows = await sql`
      UPDATE signage_regions
      SET name = COALESCE(${body.name ?? null}, name),
          pos_x = COALESCE(${body.pos_x ?? null}, pos_x),
          pos_y = COALESCE(${body.pos_y ?? null}, pos_y),
          width = COALESCE(${body.width ?? null}, width),
          height = COALESCE(${body.height ?? null}, height),
          z_index = COALESCE(${body.z_index ?? null}, z_index)
      WHERE id = ${params.regionId} AND layout_id = ${params.id}
      RETURNING *
    `;
    return NextResponse.json(rows[0] || {});
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string; regionId: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });

    const sql = neon(process.env.DATABASE_URL!);
    await sql`DELETE FROM signage_regions WHERE id = ${params.regionId} AND layout_id = ${params.id}`;
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
