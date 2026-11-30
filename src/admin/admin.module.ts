import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { BorrowRequestsModule } from '../borrow-requests/borrow-requests.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [BorrowRequestsModule, PrismaModule],
  controllers: [AdminController],
})
export class AdminModule {}