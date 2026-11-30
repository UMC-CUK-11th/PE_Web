import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpStatus } from '@nestjs/common';
import type { Repository } from 'typeorm';
import type { Member } from '../entity/member.entity.js';
import type { Rating } from '../entity/rating.entity.js';
import { ApiException } from '../exception/api.exception.js';
import { RatingService } from './rating.service.js';

describe('평점 서비스 (단위 테스트)', () => {
  const ratingRepository = { findOne: vi.fn(), save: vi.fn(), create: vi.fn() };
  const memberRepository = { findOneBy: vi.fn() };
  let service: RatingService;

  beforeEach(() => {
    vi.resetAllMocks();
    // 실제 DB를 사용하지 않고 서비스의 중복 검사와 소유권 검사만 확인합니다.
    service = new RatingService(
      ratingRepository as unknown as Repository<Rating>,
      memberRepository as unknown as Repository<Member>,
    );
  });

  it('같은 회원이 같은 영화에 평점을 중복 등록하면 409와 RATING409_1을 반환하고 저장하지 않는다', async () => {
    memberRepository.findOneBy.mockResolvedValue({ memberId: 1 });
    ratingRepository.findOne.mockResolvedValue({
      ratingId: 10,
      movieId: 550,
      member: { memberId: 1 },
    });

    const error: unknown = await service
      .create(1, { movieId: 550, score: 4 })
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiException);
    if (!(error instanceof ApiException))
      throw new Error('ApiException이 필요합니다.');
    expect(error.getStatus()).toBe(HttpStatus.CONFLICT);
    expect(error.code).toBe('RATING409_1');
    expect(ratingRepository.save).not.toHaveBeenCalled();
  });

  it('다른 회원의 평점을 수정하려 하면 403과 RATING403_1을 반환하고 저장하지 않는다', async () => {
    ratingRepository.findOne.mockResolvedValue({
      ratingId: 10,
      movieId: 550,
      score: 3,
      member: { memberId: 2 },
    });

    const error: unknown = await service
      .update(1, 10, { score: 5 })
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiException);
    if (!(error instanceof ApiException))
      throw new Error('ApiException이 필요합니다.');
    expect(error.getStatus()).toBe(HttpStatus.FORBIDDEN);
    expect(error.code).toBe('RATING403_1');
    expect(ratingRepository.save).not.toHaveBeenCalled();
  });
});
