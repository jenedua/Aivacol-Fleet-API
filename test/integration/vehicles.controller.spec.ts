import { Test } from '@nestjs/testing';
import { FindVehiclesQueryDto } from '../../src/modules/vehicles/dto/find-vehicles-query.dto';
import { VehiclesController } from '../../src/modules/vehicles/controllers/vehicles.controller';
import { VehiclesService } from '../../src/modules/vehicles/services/vehicles.service';

describe('VehiclesController', () => {
  it('delegates filtered listing to the service', async () => {
    const service = {
      findAll: jest.fn().mockResolvedValue({
        data: [],
        meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
      }),
    };
    const moduleRef = await Test.createTestingModule({
      controllers: [VehiclesController],
      providers: [{ provide: VehiclesService, useValue: service }],
    }).compile();
    const controller = moduleRef.get(VehiclesController);
    const query: FindVehiclesQueryDto = { page: 1, limit: 10, license_plate: 'ABC' };

    const result = await controller.findAll(query);

    expect(service.findAll).toHaveBeenCalledWith(query);
    expect(result.meta.total).toBe(0);
  });
});
