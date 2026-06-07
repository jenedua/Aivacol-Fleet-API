import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrandsModule } from '../brands/brands.module';
import { FleetModel } from './entities/model.entity';
import { ModelsController } from './controllers/models.controller';
import { ModelsRepository } from './repositories/models.repository';
import { ModelsService } from './services/models.service';

@Module({
  imports: [TypeOrmModule.forFeature([FleetModel]), BrandsModule],
  controllers: [ModelsController],
  providers: [ModelsService, ModelsRepository],
  exports: [ModelsService, ModelsRepository],
})
export class ModelsModule {}
