import { ConflictException } from '@nestjs/common';
import { PaginationQueryDto } from '../../src/common/dto/pagination-query.dto';
import { JwtUser } from '../../src/common/interfaces/jwt-user.interface';
import { BrandsService } from '../../src/modules/brands/services/brands.service';
import { FleetModel } from '../../src/modules/models/entities/model.entity';
import { ModelsRepository } from '../../src/modules/models/repositories/models.repository';
import { ModelsService } from '../../src/modules/models/services/models.service';

describe('ModelsService', () => {
  let service: ModelsService;
  let repository: jest.Mocked<
    Pick<
      ModelsRepository,
      'findByName' | 'findByNameExcludingId' | 'create' | 'save' | 'findAndCount' | 'findById' | 'remove'
    >
  >;
  let brandsService: jest.Mocked<Pick<BrandsService, 'findEntityById'>>;

  const user: JwtUser = {
    sub: 'user-id',
    email: 'aivacol@example.com',
    nickname: 'aivacol',
    name: 'Aivacol Admin',
  };

  beforeEach(() => {
    repository = {
      findByName: jest.fn(),
      findByNameExcludingId: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      findAndCount: jest.fn(),
      findById: jest.fn(),
      remove: jest.fn(),
    };
    brandsService = {
      findEntityById: jest.fn(),
    };
    service = new ModelsService(
      repository as unknown as ModelsRepository,
      brandsService as unknown as BrandsService,
    );
  });

  it('creates a model when the name is available', async () => {
    const model = {
      id: 'model-id',
      name: 'Corolla',
      created_at: new Date(),
      updated_at: new Date(),
      createdBy: { id: user.sub },
    } as FleetModel;

    repository.findByName.mockResolvedValue(null);
    repository.create.mockReturnValue(model);
    repository.save.mockResolvedValue(model);

    const result = await service.create({ name: 'Corolla' }, user);

    expect(result.name).toBe('Corolla');
    expect(repository.save).toHaveBeenCalledWith(model);
  });

  it('rejects duplicate model names', async () => {
    repository.findByName.mockResolvedValue({ id: 'existing-id', name: 'Corolla' } as FleetModel);

    await expect(service.create({ name: 'Corolla' }, user)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('returns paginated models', async () => {
    const query: PaginationQueryDto = { page: 1, limit: 10 };
    repository.findAndCount.mockResolvedValue([[], 0]);

    const result = await service.findAll(query);

    expect(result.meta.total).toBe(0);
    expect(result.data).toEqual([]);
  });
});
