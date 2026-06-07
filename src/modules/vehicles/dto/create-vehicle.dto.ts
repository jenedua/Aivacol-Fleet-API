import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateVehicleDto {
  @ApiProperty({ example: 'ABC1D23' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(12)
  license_plate: string;

  @ApiProperty({ example: '9BWZZZ377VT004251' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  chassis: string;

  @ApiProperty({ example: '12345678901' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  renavam: string;

  @ApiProperty({ example: 2024 })
  @Type(() => Number)
  @IsInt()
  @Min(1886)
  @Max(2100)
  year: number;

  @ApiProperty()
  @IsUUID()
  model_id: string;
}
