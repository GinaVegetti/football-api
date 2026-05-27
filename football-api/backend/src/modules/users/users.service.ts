import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  private users = [
    {
      id: 1,
      username: 'gina',
      password: bcrypt.hashSync('1234', 10),
    },
  ];

  async findByUsername(username: string) {
    return this.users.find((user) => user.username === username);
  }
}