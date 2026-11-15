import {
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  MaxLength,
  Matches,
} from 'class-validator';

export class CreateBookDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  author: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^(?:\d{9}[\dXx]|\d{13})$/, {
    message: 'ISBN must be a valid 10 or 13 digit ISBN format',
  })
  isbn: string;

  @IsInt()
  @Min(0)
  totalCopies: number;

  @IsInt()
  @Min(1)
  genreId: number;
}