// src/admin/admin.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private usersService: UsersService,
  ) {}

  getPendingRegistrations() {
    return this.usersService.findPendingRegistrations();
  }

  reviewRegistration(id: string, status: 'ACTIVE' | 'REJECTED') {
    return this.usersService.reviewPendingRegistration(id, status);
  }

  async getStats() {
    const totalUsers = await this.prisma.user.count();
    const totalCourses = await this.prisma.course.count();
    const totalEnrollments = await this.prisma.enrollment.count();

    // Example: fake values for now
    const completionRate = 72;
    const activeUsers = 85;
    const newUsersThisMonth = 15;

    return {
      totalUsers,
      totalCourses,
      totalEnrollments,
      completionRate,
      activeUsers,
      newUsersThisMonth,
    };
  }

  async getCategoryDistribution() {
    const categories = await this.prisma.course.groupBy({
      by: ['category'],
      _count: { category: true },
    });

    return categories.map(c => ({
      name: c.category,
      value: c._count.category,
    }));
  }
}
