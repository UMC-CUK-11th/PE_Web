// src/controller/favorite.controller.ts
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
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
import type { AuthenticatedRequest } from '../types/authenticated-request.js';
import { CreateFavoriteDto } from '../dto/create-favorite.dto.js';
import { AuthGuard } from '../guard/auth.guard.js';
import { FavoriteService } from '../service/favorite.service.js';

@ApiTags('즐겨찾기')
@ApiBearerAuth('bearerAuth') // 이 컨트롤러의 모든 API가 토큰을 요구합니다
@Controller('favorites')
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
@UseGuards(AuthGuard)
export class FavoriteController {
  constructor(private readonly favoriteService: FavoriteService) {}

  @ApiOperation({
    summary: '내 즐겨찾기 조회',
    description:
      '로그인한 회원의 즐겨찾기 목록을 최신 등록순으로 조회합니다. Bearer 토큰이 필요합니다.',
  })
  @ApiResponse({
    status: 200,
    description: '즐겨찾기 목록을 조회했습니다.',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '즐겨찾기 목록을 조회했습니다.',
        result: [
          {
            favoriteId: 1,
            movieId: 550,
            createdAt: '2026-11-23T12:00:00.000Z',
          },
        ],
      },
    },
  })
  @Get()
  async getMyFavorites(@Req() request: AuthenticatedRequest) {
    const result = await this.favoriteService.getMyFavorites(request.memberId);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '즐겨찾기 목록을 조회했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '즐겨찾기 해제',
    description:
      '로그인한 회원의 해당 영화 즐겨찾기를 해제합니다. Bearer 토큰이 필요하며 성공하면 본문 없이 204를 응답합니다.',
  })
  @ApiResponse({
    status: 204,
    description: '즐겨찾기 해제 성공 (응답 본문 없음)',
  })
  @ApiResponse({
    status: 400,
    description: 'COMMON400: 영화 ID는 정수여야 합니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'COMMON400',
        message: '영화 ID는 정수여야 합니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'FAVORITE404_1: 해당 즐겨찾기를 찾을 수 없습니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'FAVORITE404_1',
        message: '해당 즐겨찾기를 찾을 수 없습니다.',
        result: null,
      },
    },
  })
  @Delete(':movieId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Req() request: AuthenticatedRequest,
    @Param('movieId', ParseIntPipe) movieId: number,
  ) {
    await this.favoriteService.delete(request.memberId, movieId);
  }

  @ApiOperation({
    summary: '영화 즐겨찾기 여부 조회',
    description:
      '로그인한 회원이 해당 영화를 즐겨찾기했는지 조회합니다. Bearer 토큰이 필요하며 등록하지 않은 영화는 isFavorite false를 응답합니다.',
  })
  @ApiResponse({
    status: 400,
    description: 'COMMON400: 영화 ID는 정수여야 합니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'COMMON400',
        message: '영화 ID는 정수여야 합니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: '로그인한 회원의 즐겨찾기 여부',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '즐겨찾기 여부를 조회했습니다.',
        result: { isFavorite: false },
      },
    },
  })
  @Get(':movieId')
  async getStatus(
    @Req() request: AuthenticatedRequest,
    @Param('movieId', ParseIntPipe) movieId: number,
  ) {
    const result = await this.favoriteService.getStatus(
      request.memberId,
      movieId,
    );
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '즐겨찾기 여부를 조회했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '즐겨찾기 등록',
    description:
      '토큰의 주인인 회원이 TMDB 영화 ID 하나를 즐겨찾기에 추가합니다. Bearer 토큰이 필요합니다.',
  })
  // NestJS는 컨트롤러가 돌려주는 객체의 모양을 실행 중에 알 수 없어서, 응답 예시를 직접 적어줍니다.
  @ApiResponse({
    status: 201,
    description: '즐겨찾기 등록 성공',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON201',
        message: '즐겨찾기를 등록했습니다.',
        result: {
          favoriteId: 1,
          movieId: 550,
          createdAt: '2026-09-13T21:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 409,
    description: 'FAVORITE409_1: 이미 즐겨찾기한 영화',
    schema: {
      example: {
        isSuccess: false,
        code: 'FAVORITE409_1',
        message: '이미 이 영화를 즐겨찾기했습니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'COMMON400: 영화 ID는 양의 정수여야 합니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'COMMON400',
        message: '영화 ID는 양의 정수여야 합니다.',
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
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateFavoriteDto,
  ) {
    const memberId = request.memberId;
    const result = await this.favoriteService.create(memberId, dto);

    return {
      isSuccess: true,
      code: 'COMMON201',
      message: '즐겨찾기를 등록했습니다.',
      result,
    };
  }
}
