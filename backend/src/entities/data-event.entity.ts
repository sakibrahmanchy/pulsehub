import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { DataSource } from './data-source.entity';

@Entity('data_events')
@Unique('UQ_data_event_source_external_id', ['dataSourceId', 'externalEventId'])
export class DataEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  dataSourceId: string;

  @Column()
  eventType: string;

  @Column({ type: 'varchar', length: 255 })
  externalEventId: string;

  @Column('jsonb')
  eventData: Record<string, any>;

  @Column({ nullable: true })
  processedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => DataSource, dataSource => dataSource.events, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'dataSourceId' })
  dataSource: DataSource;
}
