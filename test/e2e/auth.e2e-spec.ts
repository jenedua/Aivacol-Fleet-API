import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AuthController } from '../../src/modules/auth/controllers/auth.controller';
import { AuthService } from '../../src/modules/auth/services/auth.service';

describe('AuthController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const authService = {
      login: jest.fn().mockResolvedValue({
        access_token: 'signed-token',
        token_type: 'Bearer',
        expires_in: '1d',
        user: {
          id: 'user-id',
          nickname: 'aivacol',
          name: 'Aivacol Admin',
          email: 'aivacol@example.com',
          created_at: new Date(),
          updated_at: new Date(),
        },
      }),
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authService }],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/auth/login (POST)', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'aivacol@example.com', password: 'Aivacol@2026!Fleet' })
      .expect(200)
      .expect(({ body }) => {
        expect(body.access_token).toBe('signed-token');
        expect(body.user).not.toHaveProperty('password');
      });
  });
});
