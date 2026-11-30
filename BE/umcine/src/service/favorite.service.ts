import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { CreateFavoriteDto } from '../dto/create-favorite.dto.js';
import { FavoriteResponseDto } from '../dto/favorite-response.dto.js';
import { Favorite } from '../entity/favorite.entity.js';
import { Member } from '../entity/member.entity.js';
import { ApiException } from '../exception/api.exception.js';

@Injectable()
export class FavoriteService {
  constructor(
    @InjectRepository(Favorite)
    private readonly favoriteRepository: Repository<Favorite>,
    @InjectRepository(Member)
    private readonly memberRepository: Repository<Member>,
  ) {}

  async getMyFavorites(memberId: number): Promise<FavoriteResponseDto[]> {
    const favorites = await this.favoriteRepository.find({
      where: { member: { memberId } },
      order: { favoriteId: 'DESC' },
    });
    return favorites.map((favorite) => FavoriteResponseDto.from(favorite));
  }

  async delete(memberId: number, movieId: number): Promise<void> {
    const result = await this.favoriteRepository.delete({
      member: { memberId },
      movieId,
    });
    if (!result.affected) {
      throw new ApiException(
        HttpStatus.NOT_FOUND,
        'FAVORITE404_1',
        '해당 즐겨찾기를 찾을 수 없습니다.',
      );
    }
  }

  async getStatus(
    memberId: number,
    movieId: number,
  ): Promise<{ isFavorite: boolean }> {
    const favorite = await this.favoriteRepository.findOne({
      where: { member: { memberId }, movieId },
    });
    return { isFavorite: favorite !== null };
  }

  async create(
    memberId: number,
    dto: CreateFavoriteDto,
  ): Promise<FavoriteResponseDto> {
    const member = await this.memberRepository.findOneBy({ memberId });
    if (!member) {
      throw new ApiException(
        HttpStatus.NOT_FOUND,
        'MEMBER404_1',
        '해당 회원을 찾을 수 없습니다.',
      );
    }
    const existing = await this.favoriteRepository.findOne({
      where: { member: { memberId }, movieId: dto.movieId },
    });
    if (existing) throw this.duplicateFavorite();

    try {
      const saved = await this.favoriteRepository.save(
        this.favoriteRepository.create({ member, movieId: dto.movieId }),
      );
      return FavoriteResponseDto.from(saved);
    } catch (error) {
      // 동시에 조회를 통과한 요청도 DB의 UNIQUE 제약에서 최종 차단합니다.
      if (error instanceof QueryFailedError) {
        const driverError = error.driverError as {
          code?: string;
          errno?: number;
        };
        if (driverError.code === 'ER_DUP_ENTRY' || driverError.errno === 1062) {
          throw this.duplicateFavorite();
        }
      }
      throw error;
    }
  }

  private duplicateFavorite(): ApiException {
    return new ApiException(
      HttpStatus.CONFLICT,
      'FAVORITE409_1',
      '이미 이 영화를 즐겨찾기했습니다.',
    );
  }
}
