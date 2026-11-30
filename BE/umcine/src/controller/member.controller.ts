// src/controller/member.controller.ts
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CreateMemberDto } from '../dto/create-member.dto.js';
import { MemberService } from '../service/member.service.js';
import type { AuthenticatedRequest } from '../types/authenticated-request.js';
import { AuthGuard } from '../guard/auth.guard.js';
import { MemberUpdateRequestDto } from '../dto/member-update-request.dto.js';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('회원')
@Controller('members')
export class MemberController {
  constructor(private readonly memberService: MemberService) {}

  @Get('nickname/:nickname')
  checkNickname(@Param('nickname') nickname: string) {
    return this.memberService.checkNickname(nickname);
  }

  @Get('email/:email')
  checkEmail(@Param('email') email: string) {
    return this.memberService.checkEmail(email);
  }

  @ApiOperation({
    summary: '회원가입',
    description:
      '이메일, 비밀번호, 닉네임으로 회원을 등록합니다. 토큰이 없어도 호출할 수 있는 공개 API입니다.',
  })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async signUp(@Body() dto: CreateMemberDto) {
    const result = await this.memberService.signUp(dto);
    return {
      isSuccess: true,
      code: 'COMMON201',
      message: '회원가입에 성공했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '내 정보 조회',
    description:
      '로그인한 회원의 이메일, 닉네임과 가입일을 조회합니다. Bearer 토큰이 필요하며 비밀번호는 응답하지 않습니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiResponse({
    status: 200,
    description: '회원 정보를 조회했습니다.',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '회원 정보를 조회했습니다.',
        result: {
          memberId: 1,
          email: 'member@umcine.com',
          nickname: '영화조아',
          createdAt: '2026-11-23T12:00:00.000Z',
        },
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
  @Get('me')
  @UseGuards(AuthGuard) // 이 줄이 없으면 토큰 없이도 호출됩니다
  async getMyInfo(@Req() request: AuthenticatedRequest) {
    // Guard가 요청에 담아둔 회원 번호를 꺼냅니다
    const memberId = request.memberId;

    const result = await this.memberService.getMyInfo(memberId);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '회원 정보를 조회했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '내 정보 수정',
    description:
      '로그인한 회원의 닉네임을 수정합니다. Bearer 토큰이 필요하며 이메일과 비밀번호는 이 API에서 수정하지 않습니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiResponse({
    status: 200,
    description: '회원 정보를 수정했습니다.',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '회원 정보를 수정했습니다.',
        result: {
          memberId: 1,
          email: 'member@umcine.com',
          nickname: '영화조아',
          createdAt: '2026-11-23T12:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'COMMON400: 닉네임은 2자 이상 12자 이하여야 합니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'COMMON400',
        message: '닉네임은 2자 이상 12자 이하여야 합니다.',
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
    description: 'MEMBER409_1: 이미 사용 중인 닉네임입니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'MEMBER409_1',
        message: '이미 사용 중인 닉네임입니다.',
        result: null,
      },
    },
  })
  @Patch('me')
  @UseGuards(AuthGuard)
  async updateMyInfo(
    @Req() request: AuthenticatedRequest,
    @Body() dto: MemberUpdateRequestDto,
  ) {
    const memberId = request.memberId;

    const result = await this.memberService.updateMyInfo(memberId, dto);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '회원 정보를 수정했습니다.',
      result,
    };
  }
}
