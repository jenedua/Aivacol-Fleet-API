import * as bcrypt from 'bcrypt';
import { AppDataSource } from '../data-source';
import { Brand } from '../../modules/brands/entities/brand.entity';
import { FleetModel } from '../../modules/models/entities/model.entity';
import { User } from '../../modules/users/entities/user.entity';
import { Vehicle } from '../../modules/vehicles/entities/vehicle.entity';
import seedVehiclesData = require('./seed_vehicles.json');

interface SeedVehicle {
  license_plate: string;
  chassis: string;
  renavam: string;
  year: number;
  model: string;
}

const DEFAULT_PASSWORD = 'Aivacol@2026!Fleet';
const seedVehicles = seedVehiclesData as SeedVehicle[];

async function runSeed(): Promise<void> {
  const dataSource = await AppDataSource.initialize();

  try {
    const users = dataSource.getRepository(User);
    const brands = dataSource.getRepository(Brand);
    const models = dataSource.getRepository(FleetModel);
    const vehicles = dataSource.getRepository(Vehicle);

    let user = await users.findOne({ where: { email: 'aivacol@example.com' } });

    if (!user) {
      user = users.create({
        nickname: 'aivacol',
        name: 'Aivacol Admin',
        email: 'aivacol@example.com',
        password: await bcrypt.hash(DEFAULT_PASSWORD, 10),
      });
      user = await users.save(user);
    }

    const brandNames = ['Toyota', 'Honda', 'Ford'];
    const brandMap = new Map<string, Brand>();

    for (const brandName of brandNames) {
      let brand = await brands.findOne({ where: { name: brandName } });

      if (!brand) {
        brand = brands.create({
          name: brandName,
          createdBy: user,
        });
        brand = await brands.save(brand);
      }

      brandMap.set(brandName, brand);
    }

    const modelDefinitions = [
      { name: 'Corolla', brand: 'Toyota' },
      { name: 'Hilux', brand: 'Toyota' },
      { name: 'Civic', brand: 'Honda' },
      { name: 'Ranger', brand: 'Ford' },
    ];
    const modelMap = new Map<string, FleetModel>();

    for (const modelDefinition of modelDefinitions) {
      let model = await models.findOne({
        where: { name: modelDefinition.name },
        relations: { brand: true },
      });

      if (!model) {
        model = models.create({
          name: modelDefinition.name,
          brand: brandMap.get(modelDefinition.brand),
          createdBy: user,
        });
        model = await models.save(model);
      }

      modelMap.set(modelDefinition.name, model);
    }

    for (const item of seedVehicles) {
      const exists = await vehicles.findOne({ where: { license_plate: item.license_plate } });

      if (!exists) {
        const model = modelMap.get(item.model);

        if (!model) {
          throw new Error(`Model not found for seeded vehicle: ${item.model}`);
        }

        const vehicle = vehicles.create({
          license_plate: item.license_plate,
          chassis: item.chassis,
          renavam: item.renavam,
          year: item.year,
          model,
          createdBy: user,
        });
        await vehicles.save(vehicle);
      }
    }
  } finally {
    await dataSource.destroy();
  }
}

runSeed()
  .then(() => {
    console.log('Seed finished successfully.');
    console.log('Default user: aivacol@example.com');
    console.log(`Default password: ${DEFAULT_PASSWORD}`);
  })
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
