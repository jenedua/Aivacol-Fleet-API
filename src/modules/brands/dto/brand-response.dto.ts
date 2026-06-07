import { ApiProperty } from '@nestjs/swagger';
import { Brand } from '../entities/brand.entity';

export class BrandResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  created_at: Date;

  @ApiProperty()
  updated_at: Date;

  @ApiProperty()
  created_by: string;

  static fromEntity(brand: Brand): BrandResponseDto {
    return {
      id: brand.id,
      name: brand.name,
      created_at: brand.created_at,
      updated_at: brand.updated_at,
      created_by: brand.createdBy?.id,
    };
  }
}
