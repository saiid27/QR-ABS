import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'qr_tokens' })
export class QrToken {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  token!: string;

  @Column({ name: 'valid_date', type: 'date' })
  validDate!: string;

  @Column({ name: 'expires_at', type: 'timestamp' })
  expiresAt!: Date;
}
