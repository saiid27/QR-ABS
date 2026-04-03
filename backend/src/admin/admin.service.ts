import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
  ) {}

  listByStatus(status: 'pending' | 'approved' | 'rejected') {
    return this.usersRepo.find({
      where: { status },
      order: { id: 'DESC' },
    });
  }

  async approve(id: number) {
    await this.usersRepo.update({ id }, { status: 'approved' });
  }

  async reject(id: number) {
    await this.usersRepo.update({ id }, { status: 'rejected' });
  }
}
