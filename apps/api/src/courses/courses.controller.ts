// src/courses/courses.controller.ts
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CreateModuleDto } from './dto/create-module.dto';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('courses')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  // === Courses ===
  @Roles(Role.ADMIN, Role.INSTRUCTOR)
  @Post()
  createCourse(@Body() dto: CreateCourseDto) {
    return this.coursesService.createCourse(dto);
  }

  @Get()
  findAllCourses() {
    return this.coursesService.findAllCourses();
  }

  @Get(':id')
  findOneCourse(@Param('id') id: string) {
    return this.coursesService.findOneCourse(id);
  }

  @Roles(Role.ADMIN, Role.INSTRUCTOR)
  @Patch(':id')
  updateCourse(@Param('id') id: string, @Body() dto: UpdateCourseDto) {
    return this.coursesService.updateCourse(id, dto);
  }

  @Roles(Role.ADMIN, Role.INSTRUCTOR)
  @Delete(':id')
  removeCourse(@Param('id') id: string) {
    return this.coursesService.removeCourse(id);
  }

  // === Modules ===
  @Roles(Role.ADMIN, Role.INSTRUCTOR)
  @Post('modules')
  createModule(@Body() dto: CreateModuleDto) {
    return this.coursesService.createModule(dto);
  }

  @Get(':courseId/modules')
  findModules(@Param('courseId') courseId: string) {
    return this.coursesService.findModules(courseId);
  }

  // === Lessons ===
  @Roles(Role.ADMIN, Role.INSTRUCTOR)
  @Post('lessons')
  createLesson(@Body() dto: CreateLessonDto) {
    return this.coursesService.createLesson(dto);
  }

  @Get('modules/:moduleId/lessons')
  findLessons(@Param('moduleId') moduleId: string) {
    return this.coursesService.findLessons(moduleId);
  }
}
