// src/admin/admin.controller.ts
import { Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  async getStats() {
    const stats = await this.adminService.getStats();
    const categories = await this.adminService.getCategoryDistribution();
    return { ...stats, categories };
  }

  @Get('users/pending')
  getPendingRegistrations() {
    return this.adminService.getPendingRegistrations();
  }

  @Patch('users/:id/approve')
  approveRegistration(@Param('id') id: string) {
    return this.adminService.reviewRegistration(id, 'ACTIVE');
  }

  @Patch('users/:id/reject')
  rejectRegistration(@Param('id') id: string) {
    return this.adminService.reviewRegistration(id, 'REJECTED');
  }
}
