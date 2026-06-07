import { Test } from '@nestjs/testing';
import { PaginationQueryDto } from '../../src/common/dto/pagination-query.dto';
import { ModelsController } from '../../src/modules/models/controllers/models.controller';
import { ModelsService } from '../../src/modules/models/services/models.service';

describe('ModelsController', () => {
  it('delegates listing to the service', async () => {
    const service = {
      findAll: jest.fn().mockResolvedValue({
        data: [],
        meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
      }),
    };
    const moduleRef = await Test.createTestingModule({
      controllers: [ModelsController],
      providers: [{ provide: ModelsService, useValue: service }],
    }).compile();
    const controller = moduleRef.get(ModelsController);
    const query: PaginationQueryDto = { page: 1, limit: 10 };

    const result = await controller.findAll(query);

    expect(service.findAll).toHaveBeenCalledWith(query);
    expect(result.meta.total).toBe(0);
  });
});
