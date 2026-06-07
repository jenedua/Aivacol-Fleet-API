import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../../src/modules/users/entities/user.entity';
import { UsersService } from '../../src/modules/users/services/users.service';
import { AuthService } from '../../src/modules/auth/services/auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: jest.Mocked<Pick<UsersService, 'findByEmailWithPassword' | 'toResponse'>>;
  let jwtService: jest.Mocked<Pick<JwtService, 'signAsync'>>;
  let configService: jest.Mocked<Pick<ConfigService, 'get'>>;

  beforeEach(() => {
    usersService = {
      findByEmailWithPassword: jest.fn(),
      toResponse: jest.fn(),
    };
    jwtService = {
      signAsync: jest.fn(),
    };
    configService = {
      get: jest.fn(),
    };

    service = new AuthService(
      usersService as unknown as UsersService,
      jwtService as unknown as JwtService,
      configService as unknown as ConfigService,
    );
  });

  it('returns a JWT when credentials are valid', async () => {
    const password = 'Aivacol@2026!Fleet';
    const user = {
      id: 'user-id',
      nickname: 'aivacol',
      name: 'Aivacol Admin',
      email: 'aivacol@example.com',
      password: await bcrypt.hash(password, 1),
      created_at: new Date(),
      updated_at: new Date(),
    } as User;

    usersService.findByEmailWithPassword.mockResolvedValue(user);
    usersService.toResponse.mockReturnValue({
      id: user.id,
      nickname: user.nickname,
      name: user.name,
      email: user.email,
      created_at: user.created_at,
      updated_at: user.updated_at,
    });
    jwtService.signAsync.mockResolvedValue('signed-token');
    configService.get.mockReturnValue('1d');

    const result = await service.login({ email: user.email, password });

    expect(result.access_token).toBe('signed-token');
    expect(result.token_type).toBe('Bearer');
    expect(result.user).not.toHaveProperty('password');
  });

  it('rejects invalid credentials', async () => {
    usersService.findByEmailWithPassword.mockResolvedValue(null);

    await expect(
      service.login({ email: 'aivacol@example.com', password: 'wrong-password' }),
    ).rejects.toThrow('Invalid credentials');
  });
});
