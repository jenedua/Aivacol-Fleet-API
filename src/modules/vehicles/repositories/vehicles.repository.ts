import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { FindVehiclesQueryDto } from '../dto/find-vehicles-query.dto';
import { Vehicle } from '../entities/vehicle.entity';

@Injectable()
export class VehiclesRepository {
  constructor(
    @InjectRepository(Vehicle)
    private readonly repository: Repository<Vehicle>,
  ) {}

  create(data: DeepPartial<Vehicle>): Vehicle {
    return this.repository.create(data);
  }

  save(vehicle: Vehicle): Promise<Vehicle> {
    return this.repository.save(vehicle);
  }

  remove(vehicle: Vehicle): Promise<Vehicle> {
    return this.repository.remove(vehicle);
  }

  findById(id: string): Promise<Vehicle | null> {
    return this.repository.findOne({
      where: { id },
      relations: {
        model: {
          brand: true,
        },
        createdBy: true,
      },
    });
  }

  findByLicensePlate(licensePlate: string): Promise<Vehicle | null> {
    return this.repository.findOne({ where: { license_plate: licensePlate } });
  }

  findByChassis(chassis: string): Promise<Vehicle | null> {
    return this.repository.findOne({ where: { chassis } });
  }

  findByRenavam(renavam: string): Promise<Vehicle | null> {
    return this.repository.findOne({ where: { renavam } });
  }

  findAndCount(query: FindVehiclesQueryDto): Promise<[Vehicle[], number]> {
    const builder = this.repository
      .createQueryBuilder('vehicle')
      .leftJoinAndSelect('vehicle.model', 'model')
      .leftJoinAndSelect('model.brand', 'brand')
      .leftJoinAndSelect('vehicle.createdBy', 'createdBy')
      .orderBy('vehicle.created_at', 'DESC')
      .skip((query.page - 1) * query.limit)
      .take(query.limit);

    if (query.license_plate) {
      builder.andWhere('vehicle.license_plate LIKE :licensePlate', {
        licensePlate: `%${query.license_plate.toUpperCase()}%`,
      });
    }

    if (query.chassis) {
      builder.andWhere('vehicle.chassis LIKE :chassis', {
        chassis: `%${query.chassis.toUpperCase()}%`,
      });
    }

    if (query.renavam) {
      builder.andWhere('vehicle.renavam LIKE :renavam', {
        renavam: `%${query.renavam.toUpperCase()}%`,
      });
    }

    if (query.year) {
      builder.andWhere('vehicle.year = :year', { year: query.year });
    }

    if (query.model_id) {
      builder.andWhere('model.id = :modelId', { modelId: query.model_id });
    }

    return builder.getManyAndCount();
  }
}
