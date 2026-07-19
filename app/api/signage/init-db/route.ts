import { NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

export async function GET() {
  try {
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ error: 'DATABASE_URL non configurato' }, { status: 500 });
    }

    const sql = neon(process.env.DATABASE_URL);

    await sql`CREATE TABLE IF NOT EXISTS signage_displays (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL, description TEXT, hardware_key TEXT UNIQUE,
      status TEXT NOT NULL DEFAULT 'offline', last_accessed TIMESTAMP,
      ip_address TEXT, mac_address TEXT,
      screen_width INTEGER DEFAULT 1920, screen_height INTEGER DEFAULT 1080,
      orientation TEXT DEFAULT 'landscape', licensed BOOLEAN DEFAULT false,
      default_layout_id UUID, display_group_id UUID,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMP DEFAULT NOW() NOT NULL, updated_at TIMESTAMP DEFAULT NOW() NOT NULL
    )`;

    await sql`CREATE TABLE IF NOT EXISTS signage_display_groups (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL, description TEXT, is_dynamic BOOLEAN DEFAULT false,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMP DEFAULT NOW() NOT NULL
    )`;

    await sql`CREATE TABLE IF NOT EXISTS signage_media (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL, type TEXT NOT NULL, file_name TEXT NOT NULL,
      file_size INTEGER DEFAULT 0, duration INTEGER DEFAULT 0,
      mime_type TEXT, url TEXT NOT NULL, thumbnail_url TEXT,
      width INTEGER, height INTEGER, tags TEXT,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMP DEFAULT NOW() NOT NULL, updated_at TIMESTAMP DEFAULT NOW() NOT NULL
    )`;

    await sql`CREATE TABLE IF NOT EXISTS signage_layouts (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL, description TEXT,
      width INTEGER NOT NULL DEFAULT 1920, height INTEGER NOT NULL DEFAULT 1080,
      background_color TEXT DEFAULT '#000000', background_image_url TEXT,
      status TEXT NOT NULL DEFAULT 'draft', duration INTEGER DEFAULT 60, tags TEXT,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMP DEFAULT NOW() NOT NULL, updated_at TIMESTAMP DEFAULT NOW() NOT NULL
    )`;

    await sql`CREATE TABLE IF NOT EXISTS signage_regions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL, layout_id UUID NOT NULL REFERENCES signage_layouts(id) ON DELETE CASCADE,
      pos_x REAL NOT NULL DEFAULT 0, pos_y REAL NOT NULL DEFAULT 0,
      width REAL NOT NULL DEFAULT 400, height REAL NOT NULL DEFAULT 300,
      z_index INTEGER DEFAULT 0, loop BOOLEAN DEFAULT true,
      created_at TIMESTAMP DEFAULT NOW() NOT NULL
    )`;

    await sql`CREATE TABLE IF NOT EXISTS signage_widgets (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      type TEXT NOT NULL, name TEXT,
      region_id UUID NOT NULL REFERENCES signage_regions(id) ON DELETE CASCADE,
      media_id UUID REFERENCES signage_media(id) ON DELETE SET NULL,
      duration INTEGER DEFAULT 10, "order" INTEGER DEFAULT 0, config TEXT,
      created_at TIMESTAMP DEFAULT NOW() NOT NULL
    )`;

    await sql`CREATE TABLE IF NOT EXISTS signage_playlists (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL, description TEXT,
      is_dynamic BOOLEAN DEFAULT false, filter_tags TEXT,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMP DEFAULT NOW() NOT NULL, updated_at TIMESTAMP DEFAULT NOW() NOT NULL
    )`;

    await sql`CREATE TABLE IF NOT EXISTS signage_playlist_items (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      playlist_id UUID NOT NULL REFERENCES signage_playlists(id) ON DELETE CASCADE,
      widget_type TEXT NOT NULL, media_id UUID REFERENCES signage_media(id) ON DELETE SET NULL,
      duration INTEGER DEFAULT 10, "order" INTEGER DEFAULT 0, config TEXT,
      created_at TIMESTAMP DEFAULT NOW() NOT NULL
    )`;

    await sql`CREATE TABLE IF NOT EXISTS signage_campaigns (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL, description TEXT,
      status TEXT NOT NULL DEFAULT 'draft',
      start_date TIMESTAMP, end_date TIMESTAMP,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMP DEFAULT NOW() NOT NULL, updated_at TIMESTAMP DEFAULT NOW() NOT NULL
    )`;

    await sql`CREATE TABLE IF NOT EXISTS signage_campaign_layouts (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      campaign_id UUID NOT NULL REFERENCES signage_campaigns(id) ON DELETE CASCADE,
      layout_id UUID NOT NULL REFERENCES signage_layouts(id) ON DELETE CASCADE,
      "order" INTEGER DEFAULT 0, duration INTEGER DEFAULT 60
    )`;

    await sql`CREATE TABLE IF NOT EXISTS signage_schedules (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL, event_type TEXT NOT NULL DEFAULT 'layout',
      layout_id UUID REFERENCES signage_layouts(id) ON DELETE SET NULL,
      campaign_id UUID REFERENCES signage_campaigns(id) ON DELETE SET NULL,
      display_id UUID REFERENCES signage_displays(id) ON DELETE CASCADE,
      display_group_id UUID REFERENCES signage_display_groups(id) ON DELETE CASCADE,
      start_date TIMESTAMP NOT NULL, end_date TIMESTAMP,
      recurrence_type TEXT DEFAULT 'none', recurrence_detail TEXT,
      day_part_id TEXT, priority INTEGER DEFAULT 0, is_priority BOOLEAN DEFAULT false,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMP DEFAULT NOW() NOT NULL, updated_at TIMESTAMP DEFAULT NOW() NOT NULL
    )`;

    await sql`CREATE TABLE IF NOT EXISTS signage_proof_of_play (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      display_id UUID NOT NULL REFERENCES signage_displays(id) ON DELETE CASCADE,
      layout_id UUID REFERENCES signage_layouts(id) ON DELETE SET NULL,
      media_id UUID REFERENCES signage_media(id) ON DELETE SET NULL,
      widget_id UUID REFERENCES signage_widgets(id) ON DELETE SET NULL,
      start_time TIMESTAMP NOT NULL, end_time TIMESTAMP NOT NULL,
      duration INTEGER NOT NULL, count INTEGER DEFAULT 1, tag TEXT,
      created_at TIMESTAMP DEFAULT NOW() NOT NULL
    )`;

    return NextResponse.json({ success: true, message: 'Tutte le tabelle signage create con successo!' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
