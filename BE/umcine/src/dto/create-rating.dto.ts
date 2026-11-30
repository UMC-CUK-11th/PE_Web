import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
// src/dto/create-rating.dto.ts
import { IsInt, IsOptional, Max, MaxLength, Min } from 'class-validator';

export class CreateRatingDto {
  @ApiProperty({ description: 'TMDB 영화 ID', example: 550, minimum: 1 })
  @IsInt({ message: '영화 ID는 정수여야 합니다.' })
  @Min(1, { message: '영화 ID는 양수여야 합니다.' })
  movieId: number;

  @ApiProperty({
    description: '1~5점 사이의 정수 별점',
    example: 4,
    minimum: 1,
    maximum: 5,
  })
  @IsInt({ message: '별점은 정수여야 합니다.' })
  @Min(1, { message: '별점은 1점 이상이어야 합니다.' })
  @Max(5, { message: '별점은 5점 이하여야 합니다.' })
  score: number;

  @ApiPropertyOptional({
    description: '선택 후기 (생략하면 null로 저장)',
    example: '재미있게 봤어요.',
    maxLength: 500,
  })
  @IsOptional()
  @MaxLength(500, { message: '후기는 500자 이하로 입력해주세요.' })
  comment?: string;
}
