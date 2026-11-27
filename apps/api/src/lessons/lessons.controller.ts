import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { LessonsService } from './lessons.service';
import { UpdateProgressDto } from './dto/update-progress.dto';
import { CreateLessonDto } from '../courses/dto/create-lesson.dto';
import type { Request } from 'express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

interface AuthRequest extends Request {
  user: { id: string; email?: string; role?: string };
}

@Controller('lessons')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  // Get all lessons by module
  @Get('module/:moduleId')
  async getLessonsByModule(@Param('moduleId') moduleId: string) {
    return this.lessonsService.findAllByModule(moduleId);
  }

  // Get single lesson
  @Get(':id')
  async getLesson(@Param('id') id: string) {
    return this.lessonsService.findOne(id);
  }

  // Update lesson progress (authenticated)
  @Post('progress')
  async updateProgress(
    @Req() req: AuthRequest,
    @Body() dto: UpdateProgressDto,
  ) {
    return this.lessonsService.updateProgress(req.user.id, dto);
  }

  // Create a lesson (protect if only instructors/admins should do this)
  @Roles(Role.ADMIN, Role.INSTRUCTOR)
  @Post('create')
  async createLesson(@Body() dto: CreateLessonDto) {
    return this.lessonsService.createLesson(dto);
  }
}
