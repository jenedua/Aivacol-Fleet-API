import { ApiProperty } from '@nestjs/swagger';
import { Vehicle } from '../entities/vehicle.entity';

interface VehicleModelResponse {
  id: string;
  name: string;
  brand_id?: string;
}

export class VehicleResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  license_plate: string;

  @ApiProperty()
  chassis: string;

  @ApiProperty()
  renavam: string;

  @ApiProperty()
  year: number;

  @ApiProperty()
  model_id: string;

  @ApiProperty()
  created_at: Date;

  @ApiProperty()
  updated_at: Date;

  @ApiProperty()
  created_by: string;

  @ApiProperty()
  model?: VehicleModelResponse;

  static fromEntity(vehicle: Vehicle): VehicleResponseDto {
    return {
      id: vehicle.id,
      license_plate: vehicle.license_plate,
      chassis: vehicle.chassis,
      renavam: vehicle.renavam,
      year: vehicle.year,
      model_id: vehicle.model?.id,
      created_at: vehicle.created_at,
      updated_at: vehicle.updated_at,
      created_by: vehicle.createdBy?.id,
      model: vehicle.model
        ? {
            id: vehicle.model.id,
            name: vehicle.model.name,
            brand_id: vehicle.model.brand?.id,
          }
        : undefined,
    };
  }
}
