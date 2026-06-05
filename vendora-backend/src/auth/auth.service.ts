import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { LoginDto, RegisterDto } from './auth.dto';
import { BlacklistService } from './blacklist.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly blacklist: BlacklistService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('Invalid credentials');
    }

    const hashed = await bcrypt.hash(dto.password, 8);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        phone: BigInt(dto.phone),
        password: hashed,
        role: dto.role,
      },
    });

    return this.signToken(user.id, user.email, Number(user.phone), user.role);
  }

  async login(dto: LoginDto) {
    console.log('Login Attempt for Email:', dto.email);
    console.log('Password provided:', dto.password);
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user) {
      console.log('User not found in database!');
      throw new UnauthorizedException('Invalid credentials');
    }
    console.log('Hashed password in DB:', user.password);

    const valid = await bcrypt.compare(dto.password, user.password);
    console.log('Is password valid?:', valid);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.signToken(user.id, user.email, Number(user.phone), user.role);
  }

  private signToken(sub: string, email: string, phone: number, role: string) {
    return { access_token: this.jwt.sign({ sub, email, phone, role }) };
  }

  logout(token: string) {
    this.blacklist.add(token);
    return { message: 'Logged out successfully' };
  }
}
