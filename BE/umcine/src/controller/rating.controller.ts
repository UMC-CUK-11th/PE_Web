// src/controller/rating.controller.ts
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { AuthenticatedRequest } from '../types/authenticated-request.js'; // 데코레이터 시그니처에 쓰는 타입은 import type 이어야 합니다
import { RatingService } from '../service/rating.service.js';
import { CreateRatingDto } from '../dto/create-rating.dto.js';
import { UpdateRatingDto } from '../dto/update-rating.dto.js';
import { AuthGuard } from '../guard/auth.guard.js';

@ApiTags('평점')
@Controller()
export class RatingController {
  constructor(private readonly ratingService: RatingService) {}

  // 5주차에 만든 유저별 평점 조회입니다. 공개 API라 AuthGuard를 붙이지 않습니다.
  @ApiOperation({
    summary: '유저별 평점 조회',
    description:
      '회원이 작성한 평점을 최신순으로 조회합니다. 토큰이 필요 없는 공개 API입니다.',
  })
  @ApiResponse({
    status: 200,
    description: '회원의 평점 목록 (기존 응답 형식인 배열로 반환)',
    schema: {
      example: [
        {
          ratingId: 1,
          movieId: 550,
          score: 4,
          comment: '재미있게 봤어요.',
          createdAt: '2026-11-23T12:00:00.000Z',
          updatedAt: '2026-11-23T12:00:00.000Z',
        },
      ],
    },
  })
  @ApiResponse({
    status: 400,
    description: 'COMMON400: 회원 ID는 정수여야 합니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'COMMON400',
        message: '회원 ID는 정수여야 합니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'MEMBER404_1: 해당 회원을 찾을 수 없습니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'MEMBER404_1',
        message: '해당 회원을 찾을 수 없습니다.',
        result: null,
      },
    },
  })
  @Get('members/:memberId/ratings')
  getMemberRatings(@Param('memberId', ParseIntPipe) memberId: number) {
    return this.ratingService.getRatingsByMember(memberId);
  }

  // 경로에서 members/:memberId가 사라지고 memberId는 Guard가 담아둔 값을 씁니다
  @ApiOperation({
    summary: '평점 등록',
    description:
      '로그인한 회원이 영화에 1~5점의 평점과 선택 후기를 등록합니다. Bearer 토큰이 필요합니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiResponse({
    status: 201,
    description: '평점을 등록했습니다.',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON201',
        message: '평점을 등록했습니다.',
        result: {
          ratingId: 1,
          movieId: 550,
          score: 4,
          comment: '재미있게 봤어요.',
          createdAt: '2026-11-23T12:00:00.000Z',
          updatedAt: '2026-11-23T12:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description:
      'COMMON400: 별점은 1점 이상 5점 이하의 정수여야 하며, 영화/평점 ID와 후기 입력 형식을 확인해야 합니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'COMMON400',
        message:
          '별점은 1점 이상 5점 이하의 정수여야 하며, 영화/평점 ID와 후기 입력 형식을 확인해야 합니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 401,
    description:
      'AUTH401_2: 토큰 없음 / AUTH401_3: 유효하지 않은 토큰 / AUTH401_4: 만료된 토큰',
    content: {
      'application/json': {
        examples: {
          missingToken: {
            value: {
              isSuccess: false,
              code: 'AUTH401_2',
              message: '로그인이 필요한 요청입니다.',
              result: null,
            },
          },
          invalidToken: {
            value: {
              isSuccess: false,
              code: 'AUTH401_3',
              message: '유효하지 않은 토큰입니다.',
              result: null,
            },
          },
          expiredToken: {
            value: {
              isSuccess: false,
              code: 'AUTH401_4',
              message: '토큰이 만료되었습니다. 다시 로그인해주세요.',
              result: null,
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'MEMBER404_1: 해당 회원을 찾을 수 없습니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'MEMBER404_1',
        message: '해당 회원을 찾을 수 없습니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 409,
    description: 'RATING409_1: 이미 이 영화에 평점을 남기셨습니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'RATING409_1',
        message: '이미 이 영화에 평점을 남기셨습니다.',
        result: null,
      },
    },
  })
  @Post('ratings')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateRatingDto,
  ) {
    const memberId = request.memberId;

    const result = await this.ratingService.create(memberId, dto);
    return {
      isSuccess: true,
      code: 'COMMON201',
      message: '평점을 등록했습니다.',
      result,
    };
  }

  // 경로에서도 :memberId가 사라지고 Guard가 담아둔 값을 씁니다
  @ApiOperation({
    summary: '평점 수정',
    description:
      '로그인한 회원이 본인의 평점과 후기를 수정합니다. Bearer 토큰이 필요하며 다른 회원의 평점은 수정할 수 없습니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiResponse({
    status: 200,
    description: '평점을 수정했습니다.',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '평점을 수정했습니다.',
        result: {
          ratingId: 1,
          movieId: 550,
          score: 4,
          comment: '재미있게 봤어요.',
          createdAt: '2026-11-23T12:00:00.000Z',
          updatedAt: '2026-11-23T12:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description:
      'COMMON400: 별점은 1점 이상 5점 이하의 정수여야 하며, 영화/평점 ID와 후기 입력 형식을 확인해야 합니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'COMMON400',
        message:
          '별점은 1점 이상 5점 이하의 정수여야 하며, 영화/평점 ID와 후기 입력 형식을 확인해야 합니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 401,
    description:
      'AUTH401_2: 토큰 없음 / AUTH401_3: 유효하지 않은 토큰 / AUTH401_4: 만료된 토큰',
    content: {
      'application/json': {
        examples: {
          missingToken: {
            value: {
              isSuccess: false,
              code: 'AUTH401_2',
              message: '로그인이 필요한 요청입니다.',
              result: null,
            },
          },
          invalidToken: {
            value: {
              isSuccess: false,
              code: 'AUTH401_3',
              message: '유효하지 않은 토큰입니다.',
              result: null,
            },
          },
          expiredToken: {
            value: {
              isSuccess: false,
              code: 'AUTH401_4',
              message: '토큰이 만료되었습니다. 다시 로그인해주세요.',
              result: null,
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 403,
    description:
      'RATING403_1: 본인이 작성한 평점만 수정하거나 삭제할 수 있습니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'RATING403_1',
        message: '본인이 작성한 평점만 수정하거나 삭제할 수 있습니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'RATING404_1: 해당 평점을 찾을 수 없습니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'RATING404_1',
        message: '해당 평점을 찾을 수 없습니다.',
        result: null,
      },
    },
  })
  @Patch('ratings/:ratingId')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async update(
    @Req() request: AuthenticatedRequest,
    @Param('ratingId', ParseIntPipe) ratingId: number,
    @Body() dto: UpdateRatingDto,
  ) {
    const memberId = request.memberId;

    const result = await this.ratingService.update(memberId, ratingId, dto);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '평점을 수정했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '평점 삭제',
    description:
      '로그인한 회원이 본인의 평점을 삭제합니다. Bearer 토큰이 필요하며 다른 회원의 평점은 삭제할 수 없습니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiResponse({
    status: 200,
    description: '평점을 삭제했습니다.',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '평점을 삭제했습니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'COMMON400: 평점 ID는 정수여야 합니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'COMMON400',
        message: '평점 ID는 정수여야 합니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 401,
    description:
      'AUTH401_2: 토큰 없음 / AUTH401_3: 유효하지 않은 토큰 / AUTH401_4: 만료된 토큰',
    content: {
      'application/json': {
        examples: {
          missingToken: {
            value: {
              isSuccess: false,
              code: 'AUTH401_2',
              message: '로그인이 필요한 요청입니다.',
              result: null,
            },
          },
          invalidToken: {
            value: {
              isSuccess: false,
              code: 'AUTH401_3',
              message: '유효하지 않은 토큰입니다.',
              result: null,
            },
          },
          expiredToken: {
            value: {
              isSuccess: false,
              code: 'AUTH401_4',
              message: '토큰이 만료되었습니다. 다시 로그인해주세요.',
              result: null,
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 403,
    description:
      'RATING403_1: 본인이 작성한 평점만 수정하거나 삭제할 수 있습니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'RATING403_1',
        message: '본인이 작성한 평점만 수정하거나 삭제할 수 있습니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'RATING404_1: 해당 평점을 찾을 수 없습니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'RATING404_1',
        message: '해당 평점을 찾을 수 없습니다.',
        result: null,
      },
    },
  })
  @Delete('ratings/:ratingId')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async delete(
    @Req() request: AuthenticatedRequest,
    @Param('ratingId', ParseIntPipe) ratingId: number,
  ) {
    const memberId = request.memberId;

    await this.ratingService.delete(memberId, ratingId);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '평점을 삭제했습니다.',
      result: null,
    };
  }
}
