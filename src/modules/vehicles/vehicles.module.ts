import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ModelsModule } from '../models/models.module';
import { VehiclesCacheService } from './cache/vehicles-cache.service';
import { VehiclesController } from './controllers/vehicles.controller';
import { Vehicle } from './entities/vehicle.entity';
import { VehiclesRepository } from './repositories/vehicles.repository';
import { VehiclesService } from './services/vehicles.service';

@Module({
  imports: [TypeOrmModule.forFeature([Vehicle]), ModelsModule],
  controllers: [VehiclesController],
  providers: [VehiclesService, VehiclesRepository, VehiclesCacheService],
  exports: [VehiclesService, VehiclesRepository, VehiclesCacheService],
})
export class VehiclesModule {}
