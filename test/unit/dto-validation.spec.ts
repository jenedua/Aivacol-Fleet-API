import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateModelDto } from '../../src/modules/models/dto/create-model.dto';
import { CreateVehicleDto } from '../../src/modules/vehicles/dto/create-vehicle.dto';

describe('DTO validation', () => {
  it('validates required vehicle fields', async () => {
    const dto = plainToInstance(CreateVehicleDto, {
      license_plate: '',
      chassis: '',
      renavam: '',
      year: 'invalid',
      model_id: 'not-a-uuid',
    });

    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
  });

  it('accepts a valid model payload', async () => {
    const dto = plainToInstance(CreateModelDto, {
      name: 'Corolla',
      brand_id: '3f58d42f-1c48-4dd2-8f96-e6d433c6414a',
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
  });
});
