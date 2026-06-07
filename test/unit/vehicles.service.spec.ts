import { ConflictException } from '@nestjs/common';
import { JwtUser } from '../../src/common/interfaces/jwt-user.interface';
import { FleetModel } from '../../src/modules/models/entities/model.entity';
import { ModelsService } from '../../src/modules/models/services/models.service';
import { VehiclesCacheService } from '../../src/modules/vehicles/cache/vehicles-cache.service';
import { FindVehiclesQueryDto } from '../../src/modules/vehicles/dto/find-vehicles-query.dto';
import { Vehicle } from '../../src/modules/vehicles/entities/vehicle.entity';
import { VehiclesRepository } from '../../src/modules/vehicles/repositories/vehicles.repository';
import { VehiclesService } from '../../src/modules/vehicles/services/vehicles.service';

describe('VehiclesService', () => {
  let service: VehiclesService;
  let repository: jest.Mocked<
    Pick<
      VehiclesRepository,
      | 'findByLicensePlate'
      | 'findByChassis'
      | 'findByRenavam'
      | 'create'
      | 'save'
      | 'findAndCount'
      | 'findById'
      | 'remove'
    >
  >;
  let modelsService: jest.Mocked<Pick<ModelsService, 'findEntityById'>>;
  let cacheService: jest.Mocked<
    Pick<VehiclesCacheService, 'createListKey' | 'createItemKey' | 'get' | 'set' | 'invalidateVehiclesCache'>
  >;

  const user: JwtUser = {
    sub: 'user-id',
    email: 'aivacol@example.com',
    nickname: 'aivacol',
    name: 'Aivacol Admin',
  };

  beforeEach(() => {
    repository = {
      findByLicensePlate: jest.fn(),
      findByChassis: jest.fn(),
      findByRenavam: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      findAndCount: jest.fn(),
      findById: jest.fn(),
      remove: jest.fn(),
    };
    modelsService = {
      findEntityById: jest.fn(),
    };
    cacheService = {
      createListKey: jest.fn(),
      createItemKey: jest.fn(),
      get: jest.fn(),
      set: jest.fn(),
      invalidateVehiclesCache: jest.fn(),
    };

    service = new VehiclesService(
      repository as unknown as VehiclesRepository,
      modelsService as unknown as ModelsService,
      cacheService as unknown as VehiclesCacheService,
    );
  });

  it('creates a vehicle and invalidates cache', async () => {
    const model = { id: 'model-id', name: 'Corolla' } as FleetModel;
    const vehicle = {
      id: 'vehicle-id',
      license_plate: 'ABC1D23',
      chassis: '9BWZZZ377VT004251',
      renavam: '12345678901',
      year: 2024,
      model,
      createdBy: { id: user.sub },
      created_at: new Date(),
      updated_at: new Date(),
    } as Vehicle;

    repository.findByLicensePlate.mockResolvedValue(null);
    repository.findByChassis.mockResolvedValue(null);
    repository.findByRenavam.mockResolvedValue(null);
    modelsService.findEntityById.mockResolvedValue(model);
    repository.create.mockReturnValue(vehicle);
    repository.save.mockResolvedValue(vehicle);

    const result = await service.create(
      {
        license_plate: 'abc1d23',
        chassis: '9bwzzz377vt004251',
        renavam: '12345678901',
        year: 2024,
        model_id: 'model-id',
      },
      user,
    );

    expect(result.license_plate).toBe('ABC1D23');
    expect(cacheService.invalidateVehiclesCache).toHaveBeenCalledTimes(1);
  });

  it('rejects duplicate license plate', async () => {
    repository.findByLicensePlate.mockResolvedValue({ id: 'existing-id' } as Vehicle);

    await expect(
      service.create(
        {
          license_plate: 'ABC1D23',
          chassis: '9BWZZZ377VT004251',
          renavam: '12345678901',
          year: 2024,
          model_id: 'model-id',
        },
        user,
      ),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('returns cached vehicle lists before querying the repository', async () => {
    const query: FindVehiclesQueryDto = { page: 1, limit: 10 };
    const cached = {
      data: [],
      meta: {
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
      },
    };

    cacheService.createListKey.mockReturnValue('vehicles:list:hash');
    cacheService.get.mockResolvedValue(cached);

    const result = await service.findAll(query);

    expect(result).toBe(cached);
    expect(repository.findAndCount).not.toHaveBeenCalled();
  });

  it('stores vehicle lists in cache after repository lookup', async () => {
    const query: FindVehiclesQueryDto = { page: 1, limit: 10 };

    cacheService.createListKey.mockReturnValue('vehicles:list:hash');
    cacheService.get.mockResolvedValue(null);
    repository.findAndCount.mockResolvedValue([[], 0]);

    const result = await service.findAll(query);

    expect(result.meta.total).toBe(0);
    expect(cacheService.set).toHaveBeenCalledWith('vehicles:list:hash', result);
  });
});
