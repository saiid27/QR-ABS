import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'users' })
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'full_name' })
  fullName!: string;

  @Column()
  email!: string;

  @Column({ name: 'password_hash' })
  passwordHash!: string;

  @Column({ nullable: true })
  phone?: string;

  @Column({ name: 'job_title', nullable: true })
  jobTitle?: string;

  @Column()
  role!: 'admin' | 'worker';

  @Column()
  status!: 'pending' | 'approved' | 'rejected';
}
