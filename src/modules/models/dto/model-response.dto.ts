import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FleetModel } from '../entities/model.entity';

export class ModelResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiPropertyOptional()
  brand_id?: string;

  @ApiProperty()
  created_at: Date;

  @ApiProperty()
  updated_at: Date;

  @ApiProperty()
  created_by: string;

  static fromEntity(model: FleetModel): ModelResponseDto {
    return {
      id: model.id,
      name: model.name,
      brand_id: model.brand?.id,
      created_at: model.created_at,
      updated_at: model.updated_at,
      created_by: model.createdBy?.id,
    };
  }
}
