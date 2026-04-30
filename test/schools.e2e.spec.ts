import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AuthGuard } from '@nestjs/passport';
import request from 'supertest';
import { SchoolsModule } from '../src/schools/schools.module';
import { SchoolsService } from '../src/schools/schools.service';
import { PrismaService } from '../src/prisma/prisma.service';

class FakeAuthGuard {
  constructor(private readonly role: string) {}
  canActivate(ctx: any) {
    const req = ctx.switchToHttp().getRequest();
    req.user = { userId: 'u1', role: this.role };
    return true;
  }
}

const sample = () => ({
  id: '11111111-1111-1111-1111-111111111111',
  name: 'Lycée Limamou Laye',
  region: 'Dakar',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

async function buildApp(role: 'admin' | 'teacher' | 'student') {
  const moduleRef = await Test.createTestingModule({
    imports: [SchoolsModule],
  })
    .overrideProvider(PrismaService)
    .useValue({})
    .overrideProvider(SchoolsService)
    .useValue({
      create: jest.fn().mockResolvedValue(sample()),
      findAll: jest.fn().mockResolvedValue([sample()]),
      findById: jest.fn().mockResolvedValue(sample()),
      update: jest.fn().mockResolvedValue({ ...sample(), name: 'Nouveau' }),
      remove: jest.fn().mockResolvedValue(undefined),
    })
    .overrideGuard(AuthGuard('jwt'))
    .useValue(new FakeAuthGuard(role))
    .compile();

  const app: INestApplication = moduleRef.createNestApplication();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.init();
  return app;
}

describe('Schools HTTP (e2e)', () => {
  let app: INestApplication;

  afterEach(async () => {
    if (app) await app.close();
  });

  it('GET /schools/health — public', async () => {
    app = await buildApp('student');
    await request(app.getHttpServer())
      .get('/schools/health')
      .expect(200)
      .expect({ status: 'ok', service: 'schools-service' });
  });

  it('GET /schools — authenticated returns list', async () => {
    app = await buildApp('student');
    await request(app.getHttpServer()).get('/schools').expect(200);
  });

  it('POST /schools — admin succeeds', async () => {
    app = await buildApp('admin');
    await request(app.getHttpServer())
      .post('/schools')
      .send({ name: 'Lycée Limamou Laye', region: 'Dakar' })
      .expect(201);
  });

  it('POST /schools — teacher forbidden', async () => {
    app = await buildApp('teacher');
    await request(app.getHttpServer())
      .post('/schools')
      .send({ name: 'Lycée Limamou Laye', region: 'Dakar' })
      .expect(403);
  });

  it('POST /schools — validation rejects empty name', async () => {
    app = await buildApp('admin');
    await request(app.getHttpServer())
      .post('/schools')
      .send({ name: '', region: 'Dakar' })
      .expect(400);
  });

  it('PATCH /schools/:id — admin succeeds', async () => {
    app = await buildApp('admin');
    await request(app.getHttpServer())
      .patch('/schools/11111111-1111-1111-1111-111111111111')
      .send({ name: 'Nouveau' })
      .expect(200);
  });

  it('DELETE /schools/:id — student forbidden', async () => {
    app = await buildApp('student');
    await request(app.getHttpServer())
      .delete('/schools/11111111-1111-1111-1111-111111111111')
      .expect(403);
  });

  it('DELETE /schools/:id — admin returns 204', async () => {
    app = await buildApp('admin');
    await request(app.getHttpServer())
      .delete('/schools/11111111-1111-1111-1111-111111111111')
      .expect(204);
  });

  it('GET /schools/:id — rejects non-UUID', async () => {
    app = await buildApp('student');
    await request(app.getHttpServer()).get('/schools/not-a-uuid').expect(400);
  });
});
