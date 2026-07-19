import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { neon } from '@neondatabase/serverless';

export async function POST(req: NextRequest, { params }: { params: { id: string; regionId: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });

    const body = await req.json();
    const sql = neon(process.env.DATABASE_URL!);

    // Conta i widget esistenti per l'ordine
    const existing = await sql`SELECT COUNT(*)::int as count FROM signage_widgets WHERE region_id = ${params.regionId}`;
    const order = (existing[0]?.count || 0);

    const rows = await sql`
      INSERT INTO signage_widgets (type, name, region_id, media_id, duration, "order", config)
      VALUES (${body.type}, ${body.name || null}, ${params.regionId}, ${body.media_id || null}, ${body.duration || 10}, ${order}, ${body.config || null})
      RETURNING *
    `;
    return NextResponse.json(rows[0]);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
