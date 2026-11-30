import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestStatusDto } from './dto/update-borrow-request-status.dto';
import { BorrowStatus } from '@prisma/client';
import { calculateFine } from './fine-calculator';

@Injectable()
export class BorrowRequestsService {
  private readonly fineRatePerDay = 20;

  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const books = await this.prisma.book.findMany({
      where: {
        id: {
          in: dto.bookIds,
        },
      },
    });

    if (books.length !== dto.bookIds.length) {
      throw new BadRequestException('One or more books do not exist');
    }

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        status: BorrowStatus.PENDING,
        items: {
          create: dto.bookIds.map((bookId) => ({
            bookId,
          })),
        },
      },
      include: {
        items: {
          include: {
            book: true,
          },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            book: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: number) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            book: true,
          },
        },
      },
    });

    if (!request) {
      throw new NotFoundException('Borrow request not found');
    }

    return request;
  }

  async updateStatus(
    id: number,
    dto: UpdateBorrowRequestStatusDto,
  ) {
    const request = await this.findOne(id);

    if (request.status === BorrowStatus.RETURNED) {
      throw new BadRequestException(
        'This borrow request has already been returned',
      );
    }

    if (request.status === BorrowStatus.REJECTED) {
      throw new BadRequestException(
        'A rejected borrow request cannot be updated',
      );
    }

    if (
      dto.status === BorrowStatus.BORROWED &&
      !dto.dueDate &&
      !request.dueDate
    ) {
      throw new BadRequestException(
        'A due date is required when approving a borrow request',
      );
    }

    if (
      dto.status === BorrowStatus.RETURNED &&
      request.status !== BorrowStatus.BORROWED
    ) {
      throw new BadRequestException(
        'Only borrowed books can be marked as returned',
      );
    }

    const dueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : request.dueDate;

    let fineAmount = request.fineAmount;
    let returnedAt: Date | null = request.returnedAt;

    if (dto.status === BorrowStatus.RETURNED) {
      if (!dueDate) {
        throw new BadRequestException(
          'A due date is required before returning books',
        );
      }

      returnedAt = new Date();

      fineAmount = calculateFine(
        dueDate,
        returnedAt,
        this.fineRatePerDay,
      );
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status: dto.status,
        dueDate: dueDate ?? undefined,
        returnedAt,
        fineAmount,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            book: true,
          },
        },
      },
    });
  }
}