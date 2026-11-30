import {
  IsInt,
  IsDateString,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateBookingDto {
  @IsInt()
  spaceId: number;

  @IsDateString()
  startTime: string;

  @IsDateString()
  endTime: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  purpose?: string;
}