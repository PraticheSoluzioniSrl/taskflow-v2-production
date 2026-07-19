import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { neon } from '@neondatabase/serverless';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json([], { status: 401 });

    const sql = neon(process.env.DATABASE_URL!);

    // Verifica che il layout appartenga all'utente
    const layout = await sql`SELECT id FROM signage_layouts WHERE id = ${params.id} AND user_id = ${session.user.id}`;
    if (layout.length === 0) return NextResponse.json([], { status: 404 });

    // Fetch regioni con widget
    const regions = await sql`SELECT * FROM signage_regions WHERE layout_id = ${params.id} ORDER BY z_index ASC`;

    // Fetch widget per ogni regione
    const regionsWithWidgets = await Promise.all(
      regions.map(async (region) => {
        const widgets = await sql`SELECT * FROM signage_widgets WHERE region_id = ${region.id} ORDER BY "order" ASC`;
        return { ...region, widgets };
      })
    );

    return NextResponse.json(regionsWithWidgets);
  } catch (error: any) {
    return NextResponse.json([]);
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });

    const body = await req.json();
    const sql = neon(process.env.DATABASE_URL!);

    // Verifica ownership
    const layout = await sql`SELECT id FROM signage_layouts WHERE id = ${params.id} AND user_id = ${session.user.id}`;
    if (layout.length === 0) return NextResponse.json({ error: 'Non trovato' }, { status: 404 });

    const rows = await sql`
      INSERT INTO signage_regions (name, layout_id, pos_x, pos_y, width, height)
      VALUES (${body.name || 'Nuova Regione'}, ${params.id}, ${body.pos_x || 0}, ${body.pos_y || 0}, ${body.width || 400}, ${body.height || 300})
      RETURNING *
    `;
    return NextResponse.json(rows[0]);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
