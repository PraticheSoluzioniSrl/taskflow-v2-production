import { pgTable, text, timestamp, boolean, integer, uuid, real } from 'drizzle-orm/pg-core';
import { InferSelectModel } from 'drizzle-orm';
import { users } from './schema';

export const displays = pgTable('signage_displays', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  description: text('description'),
  hardwareKey: text('hardware_key').unique(),
  status: text('status').notNull().default('offline'),
  lastAccessed: timestamp('last_accessed'),
  ipAddress: text('ip_address'),
  macAddress: text('mac_address'),
  screenWidth: integer('screen_width').default(1920),
  screenHeight: integer('screen_height').default(1080),
  orientation: text('orientation').default('landscape'),
  licensed: boolean('licensed').default(false),
  defaultLayoutId: uuid('default_layout_id'),
  displayGroupId: uuid('display_group_id'),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const displayGroups = pgTable('signage_display_groups', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  description: text('description'),
  isDynamic: boolean('is_dynamic').default(false),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const media = pgTable('signage_media', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  type: text('type').notNull(),
  fileName: text('file_name').notNull(),
  fileSize: integer('file_size').default(0),
  duration: integer('duration').default(0),
  mimeType: text('mime_type'),
  url: text('url').notNull(),
  thumbnailUrl: text('thumbnail_url'),
  width: integer('width'),
  height: integer('height'),
  tags: text('tags'),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const layouts = pgTable('signage_layouts', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  description: text('description'),
  width: integer('width').notNull().default(1920),
  height: integer('height').notNull().default(1080),
  backgroundColor: text('background_color').default('#000000'),
  backgroundImageUrl: text('background_image_url'),
  status: text('status').notNull().default('draft'),
  duration: integer('duration').default(60),
  tags: text('tags'),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const regions = pgTable('signage_regions', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  layoutId: uuid('layout_id').notNull().references(() => layouts.id, { onDelete: 'cascade' }),
  posX: real('pos_x').notNull().default(0),
  posY: real('pos_y').notNull().default(0),
  width: real('width').notNull().default(400),
  height: real('height').notNull().default(300),
  zIndex: integer('z_index').default(0),
  loop: boolean('loop').default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const widgets = pgTable('signage_widgets', {
  id: uuid('id').primaryKey().defaultRandom(),
  type: text('type').notNull(),
  name: text('name'),
  regionId: uuid('region_id').notNull().references(() => regions.id, { onDelete: 'cascade' }),
  mediaId: uuid('media_id').references(() => media.id, { onDelete: 'set null' }),
  duration: integer('duration').default(10),
  order: integer('order').default(0),
  config: text('config'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const playlists = pgTable('signage_playlists', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  description: text('description'),
  isDynamic: boolean('is_dynamic').default(false),
  filterTags: text('filter_tags'),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const playlistItems = pgTable('signage_playlist_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  playlistId: uuid('playlist_id').notNull().references(() => playlists.id, { onDelete: 'cascade' }),
  widgetType: text('widget_type').notNull(),
  mediaId: uuid('media_id').references(() => media.id, { onDelete: 'set null' }),
  duration: integer('duration').default(10),
  order: integer('order').default(0),
  config: text('config'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const campaigns = pgTable('signage_campaigns', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  description: text('description'),
  status: text('status').notNull().default('draft'),
  startDate: timestamp('start_date'),
  endDate: timestamp('end_date'),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const campaignLayouts = pgTable('signage_campaign_layouts', {
  id: uuid('id').primaryKey().defaultRandom(),
  campaignId: uuid('campaign_id').notNull().references(() => campaigns.id, { onDelete: 'cascade' }),
  layoutId: uuid('layout_id').notNull().references(() => layouts.id, { onDelete: 'cascade' }),
  order: integer('order').default(0),
  duration: integer('duration').default(60),
});

export const schedules = pgTable('signage_schedules', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  eventType: text('event_type').notNull().default('layout'),
  layoutId: uuid('layout_id').references(() => layouts.id, { onDelete: 'set null' }),
  campaignId: uuid('campaign_id').references(() => campaigns.id, { onDelete: 'set null' }),
  displayId: uuid('display_id').references(() => displays.id, { onDelete: 'cascade' }),
  displayGroupId: uuid('display_group_id').references(() => displayGroups.id, { onDelete: 'cascade' }),
  startDate: timestamp('start_date').notNull(),
  endDate: timestamp('end_date'),
  recurrenceType: text('recurrence_type').default('none'),
  recurrenceDetail: text('recurrence_detail'),
  dayPartId: text('day_part_id'),
  priority: integer('priority').default(0),
  isPriority: boolean('is_priority').default(false),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const proofOfPlay = pgTable('signage_proof_of_play', {
  id: uuid('id').primaryKey().defaultRandom(),
  displayId: uuid('display_id').notNull().references(() => displays.id, { onDelete: 'cascade' }),
  layoutId: uuid('layout_id').references(() => layouts.id, { onDelete: 'set null' }),
  mediaId: uuid('media_id').references(() => media.id, { onDelete: 'set null' }),
  widgetId: uuid('widget_id').references(() => widgets.id, { onDelete: 'set null' }),
  startTime: timestamp('start_time').notNull(),
  endTime: timestamp('end_time').notNull(),
  duration: integer('duration').notNull(),
  count: integer('count').default(1),
  tag: text('tag'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type Display = InferSelectModel<typeof displays>;
export type DisplayGroup = InferSelectModel<typeof displayGroups>;
export type Media = InferSelectModel<typeof media>;
export type Layout = InferSelectModel<typeof layouts>;
export type Region = InferSelectModel<typeof regions>;
export type Widget = InferSelectModel<typeof widgets>;
export type Playlist = InferSelectModel<typeof playlists>;
export type PlaylistItem = InferSelectModel<typeof playlistItems>;
export type Campaign = InferSelectModel<typeof campaigns>;
export type CampaignLayout = InferSelectModel<typeof campaignLayouts>;
export type Schedule = InferSelectModel<typeof schedules>;
export type ProofOfPlay = InferSelectModel<typeof proofOfPlay>;
