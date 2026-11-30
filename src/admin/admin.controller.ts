import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';

import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

import { BorrowRequestsService } from '../borrow-requests/borrow-requests.service';
import { UpdateBorrowRequestStatusDto } from '../borrow-requests/dto/update-borrow-request-status.dto';
import { PrismaService } from '../prisma/prisma.service';

@Controller('admin')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(Role.LIBRARIAN)
export class AdminController {
  constructor(
    private readonly borrowRequestsService: BorrowRequestsService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('borrow-requests')
  findAllBorrowRequests() {
    return this.borrowRequestsService.findAll();
  }

  @Patch('borrow-requests/:id/status')
  updateBorrowRequest(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestStatusDto,
  ) {
    return this.borrowRequestsService.updateStatus(id, dto);
  }

  @Get('bookings')
  findAllBookings() {
    return this.prisma.booking.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        space: true,
      },
      orderBy: {
        startTime: 'asc',
      },
    });
  }
}