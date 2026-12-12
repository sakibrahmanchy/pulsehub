import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { RedisModule } from '../../common/redis/redis.module';
import { DataIntegrationModule } from './data-integration.module';
import { DataIntegrationService } from './data-integration.service';
import { EventProcessorService } from './services/event-processor.service';
import { FacebookPixelAdapterService } from './adapters/facebook-pixel.adapter.service';
import {IngestionAdapterFactory} from "@/modules/data-integration/adapters/ingestion-adapter.factory";

// Runs against the Docker Compose Postgres and Redis:
// docker compose exec backend npx jest src/modules/data-integration/data-integration.integration.spec.ts
describe('DataIntegration (integration)', () => {
  let app, db: DataSource, userId: string, sourceId: string;

  const batch = [
    { source: 'facebook_pixel', eventType: 'facebook_pixel_Purchase', eventData: { eventId: 'e1', eventTime: '2026-01-05T10:00:00Z', userId: 'u1' } },
    { source: 'facebook_pixel', eventType: 'facebook_pixel_PageView', eventData: { eventId: 'e2', eventTime: '2026-01-05T10:01:00Z', userId: 'u1' } },
    { source: 'facebook_pixel', eventType: 'facebook_pixel_PageView', eventData: { eventId: 'e3', eventTime: '2026-01-05T10:07:00Z', userId: 'u1' } },
  ];

  const count = async () =>
    (await db.query(`SELECT count(*)::int AS n FROM data_events WHERE "dataSourceId" = $1`, [sourceId]))[0].n;

  beforeAll(async () => {
    app = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: process.env.DATABASE_HOST,
          port: Number(process.env.DATABASE_PORT),
          username: process.env.DATABASE_USERNAME,
          password: process.env.DATABASE_PASSWORD,
          database: process.env.DATABASE_NAME,
          entities: [__dirname + '/../../entities/*.entity.ts'],
          synchronize: true,
        }),
        RedisModule,
        DataIntegrationModule,
      ],
    }).compile();
    db = app.get(DataSource);

    [{ id: userId }] = await db.query(
      `INSERT INTO users (email, "passwordHash") VALUES ($1, 'x') RETURNING id`,
      [`integration-${Date.now()}@test.io`],
    );
    [{ id: sourceId }] = await db.query(
      `INSERT INTO data_sources ("userId", "sourceType", name) VALUES ($1, 'facebook_pixel', 'Integration pixel') RETURNING id`,
      [userId],
    );
  });

  beforeEach(async () => {
    jest.restoreAllMocks();
    jest.spyOn(app.get(FacebookPixelAdapterService), 'fetchEvents').mockResolvedValue(batch as any);
    await db.query(`DELETE FROM data_events WHERE "dataSourceId" = $1`, [sourceId]);
  });

  afterAll(async () => {
    if (userId) await db.query(`DELETE FROM users WHERE id = $1`, [userId]); // cascades to sources and events
    await app?.close();
  });

  it('processEvents stores one row per event', async () => {
    const saved = await app.get(EventProcessorService).processEvents(batch, sourceId);

    expect(saved).toHaveLength(3);
    expect(await count()).toBe(3);
  });

  it('syncDataSource stores the fetched events and updates lastSyncAt', async () => {
    const result = await app.get(DataIntegrationService).syncDataSource(sourceId, userId);

    expect(result).toEqual({ success: true, eventsCount: 3 });
    expect(await count()).toBe(3);
    const [source] = await db.query(`SELECT "lastSyncAt" FROM data_sources WHERE id = $1`, [sourceId]);
    expect(source.lastSyncAt).not.toBeNull();
  });

  it('keys a replay the same and separate actions differently', () => {
    const factory = app.get(IngestionAdapterFactory);
    const fb = factory.getAdapter('facebook_pixel');
    const pageView = (eventId: string, eventTime: string) => ({
      eventType: 'facebook_pixel_event',
      eventData: {
        eventId,
        eventName: 'PageView',
        eventTime
      },
      timestamp: new Date()
    })

    const first = fb.getEventId(pageView('e2', '10:01'));
    const replay = fb.getEventId(pageView('e2', '10:01'));
    const secondView = fb.getEventId(pageView('e3', '10:07'));
    expect(replay).toBe(first);
    expect(secondView).not.toBe(first);
  })
});
