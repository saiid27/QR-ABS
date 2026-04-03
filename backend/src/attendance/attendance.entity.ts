import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'attendance' })
export class Attendance {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'user_id' })
  userId!: number;

  @Column({ name: 'attend_date', type: 'date' })
  attendDate!: string;

  @Column({ name: 'attend_time', type: 'time', nullable: true })
  attendTime?: string;

  @Column()
  status!: 'present' | 'late' | 'absent' | 'rejected';

  @Column({ name: 'gps_lat', type: 'numeric', nullable: true })
  gpsLat?: string;

  @Column({ name: 'gps_lng', type: 'numeric', nullable: true })
  gpsLng?: string;

  @Column({ name: 'ip_address', nullable: true })
  ipAddress?: string;
}
