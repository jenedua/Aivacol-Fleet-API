import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { JwtUser } from '../../../common/interfaces/jwt-user.interface';
import { PaginatedResult } from '../../../common/interfaces/paginated-result.interface';
import { createPaginatedResult } from '../../../common/utils/pagination.util';
import { FleetModel } from '../../models/entities/model.entity';
import { ModelsService } from '../../models/services/models.service';
import { User } from '../../users/entities/user.entity';
import { VehiclesCacheService } from '../cache/vehicles-cache.service';
import { CreateVehicleDto } from '../dto/create-vehicle.dto';
import { FindVehiclesQueryDto } from '../dto/find-vehicles-query.dto';
import { UpdateVehicleDto } from '../dto/update-vehicle.dto';
import { VehicleResponseDto } from '../dto/vehicle-response.dto';
import { Vehicle } from '../entities/vehicle.entity';
import { VehiclesRepository } from '../repositories/vehicles.repository';

@Injectable()
export class VehiclesService {
  constructor(
    private readonly vehiclesRepository: VehiclesRepository,
    private readonly modelsService: ModelsService,
    private readonly vehiclesCacheService: VehiclesCacheService,
  ) {}

  async create(dto: CreateVehicleDto, user: JwtUser): Promise<VehicleResponseDto> {
    const normalized = this.normalizeVehicleDto(dto);
    await this.ensureUniqueFields(normalized);
    const model = await this.modelsService.findEntityById(normalized.model_id);

    const vehicle = this.vehiclesRepository.create({
      license_plate: normalized.license_plate,
      chassis: normalized.chassis,
      renavam: normalized.renavam,
      year: normalized.year,
      model,
      createdBy: { id: user.sub } as User,
    });

    const saved = await this.vehiclesRepository.save(vehicle);
    await this.vehiclesCacheService.invalidateVehiclesCache();
    return VehicleResponseDto.fromEntity(saved);
  }

  async findAll(query: FindVehiclesQueryDto): Promise<PaginatedResult<VehicleResponseDto>> {
    const cacheKey = this.vehiclesCacheService.createListKey(query);
    const cached = await this.vehiclesCacheService.get<PaginatedResult<VehicleResponseDto>>(cacheKey);

    if (cached) {
      return cached;
    }

    const [vehicles, total] = await this.vehiclesRepository.findAndCount(query);
    const result = createPaginatedResult(
      vehicles.map((vehicle) => VehicleResponseDto.fromEntity(vehicle)),
      query.page,
      query.limit,
      total,
    );

    await this.vehiclesCacheService.set(cacheKey, result);
    return result;
  }

  async findOne(id: string): Promise<VehicleResponseDto> {
    const cacheKey = this.vehiclesCacheService.createItemKey(id);
    const cached = await this.vehiclesCacheService.get<VehicleResponseDto>(cacheKey);

    if (cached) {
      return cached;
    }

    const vehicle = await this.findEntityById(id);
    const response = VehicleResponseDto.fromEntity(vehicle);
    await this.vehiclesCacheService.set(cacheKey, response);
    return response;
  }

  async update(id: string, dto: UpdateVehicleDto): Promise<VehicleResponseDto> {
    const vehicle = await this.findEntityById(id);
    const normalized = this.normalizeVehicleDto(dto);

    await this.ensureUniqueFields(normalized, id);

    if (normalized.license_plate) {
      vehicle.license_plate = normalized.license_plate;
    }

    if (normalized.chassis) {
      vehicle.chassis = normalized.chassis;
    }

    if (normalized.renavam) {
      vehicle.renavam = normalized.renavam;
    }

    if (normalized.year) {
      vehicle.year = normalized.year;
    }

    if (normalized.model_id) {
      vehicle.model = (await this.modelsService.findEntityById(normalized.model_id)) as FleetModel;
    }

    const saved = await this.vehiclesRepository.save(vehicle);
    await this.vehiclesCacheService.invalidateVehiclesCache();
    return VehicleResponseDto.fromEntity(saved);
  }

  async remove(id: string): Promise<void> {
    const vehicle = await this.findEntityById(id);
    await this.vehiclesRepository.remove(vehicle);
    await this.vehiclesCacheService.invalidateVehiclesCache();
  }

  private async findEntityById(id: string): Promise<Vehicle> {
    const vehicle = await this.vehiclesRepository.findById(id);

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    return vehicle;
  }

  private normalizeVehicleDto<T extends Partial<CreateVehicleDto>>(dto: T): T {
    return {
      ...dto,
      license_plate: dto.license_plate?.trim().toUpperCase(),
      chassis: dto.chassis?.trim().toUpperCase(),
      renavam: dto.renavam?.trim().toUpperCase(),
    };
  }

  private async ensureUniqueFields(
    dto: Partial<CreateVehicleDto>,
    ignoredVehicleId?: string,
  ): Promise<void> {
    if (dto.license_plate) {
      const existing = await this.vehiclesRepository.findByLicensePlate(dto.license_plate);
      this.throwIfConflict(existing, ignoredVehicleId, 'Vehicle license plate already exists');
    }

    if (dto.chassis) {
      const existing = await this.vehiclesRepository.findByChassis(dto.chassis);
      this.throwIfConflict(existing, ignoredVehicleId, 'Vehicle chassis already exists');
    }

    if (dto.renavam) {
      const existing = await this.vehiclesRepository.findByRenavam(dto.renavam);
      this.throwIfConflict(existing, ignoredVehicleId, 'Vehicle renavam already exists');
    }
  }

  private throwIfConflict(vehicle: Vehicle | null, ignoredVehicleId: string | undefined, message: string) {
    if (vehicle && vehicle.id !== ignoredVehicleId) {
      throw new ConflictException(message);
    }
  }
}
