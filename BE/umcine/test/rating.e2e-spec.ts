import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import type { Repository } from 'typeorm';
import { RatingController } from '../src/controller/rating.controller.js';
import { Member } from '../src/entity/member.entity.js';
import { Rating } from '../src/entity/rating.entity.js';
import { HttpExceptionFilter } from '../src/filter/http-exception.filter.js';
import { RatingService } from '../src/service/rating.service.js';

describe('평점 API (통합 테스트)', () => {
  let app: INestApplication;
  let ratingRepository: Repository<Rating>;
  let member: Member;
  let authorization: string;

  beforeAll(async () => {
    // 메모리 DB만 사용하며 개발 DB와 실제 JWT 비밀키는 사용하지 않습니다.
    const module = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'sqljs',
          autoSave: false,
          entities: [Member, Rating],
          synchronize: true,
        }),
        TypeOrmModule.forFeature([Member, Rating]),
        JwtModule.register({
          global: true,
          secret: 'rating-e2e-test-secret-only',
          signOptions: { expiresIn: 3600 },
        }),
      ],
      controllers: [RatingController],
      providers: [RatingService],
    }).compile();
    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();

    const memberRepository = module.get<Repository<Member>>(
      getRepositoryToken(Member),
    );
    ratingRepository = module.get<Repository<Rating>>(
      getRepositoryToken(Rating),
    );
    member = await memberRepository.save(
      memberRepository.create({
        email: 'rating-test@umcine.com',
        nickname: '평점테스터',
        password: 'test-fixture-not-used-for-login',
      }),
    );
    const token = module
      .get(JwtService)
      .sign({ sub: String(member.memberId), email: member.email });
    authorization = 'Bearer ' + token;
  });

  beforeEach(async () => {
    await ratingRepository.clear();
  });
  afterAll(async () => {
    await app?.close();
  });

  it('토큰 없이 POST /ratings를 요청하면 401과 AUTH401_2를 응답하고 평점을 저장하지 않는다', async () => {
    const response = await request(app.getHttpServer())
      .post('/ratings')
      .send({ movieId: 550, score: 4 })
      .expect(401);

    expect(response.body).toMatchObject({
      isSuccess: false,
      code: 'AUTH401_2',
      result: null,
    });
    expect(await ratingRepository.count()).toBe(0);
  });

  it('유효한 토큰으로 POST /ratings를 요청하면 201과 COMMON201을 응답하고 해당 회원의 평점을 저장한다', async () => {
    const response = await request(app.getHttpServer())
      .post('/ratings')
      .set('Authorization', authorization)
      .send({ movieId: 550, score: 4, comment: '재미있게 봤어요.' })
      .expect(201);

    expect(response.body).toMatchObject({
      isSuccess: true,
      code: 'COMMON201',
      result: { movieId: 550, score: 4, comment: '재미있게 봤어요.' },
    });
    expect(response.body.result).not.toHaveProperty('password');
    expect(response.body.result).not.toHaveProperty('member');
    const saved = await ratingRepository.findOne({
      where: { movieId: 550 },
      relations: { member: true },
    });
    expect(saved?.member.memberId).toBe(member.memberId);
    expect(saved?.score).toBe(4);
    expect(await ratingRepository.count()).toBe(1);
  });
});
