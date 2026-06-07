import 'reflect-metadata';
import * as dotenv from 'dotenv';
import { join } from 'path';
import { DataSource } from 'typeorm';
import { Brand } from '../modules/brands/entities/brand.entity';
import { FleetModel } from '../modules/models/entities/model.entity';
import { User } from '../modules/users/entities/user.entity';
import { Vehicle } from '../modules/vehicles/entities/vehicle.entity';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'mssql',
  host: process.env.DATABASE_HOST ?? 'localhost',
  port: Number(process.env.DATABASE_PORT ?? 1433),
  username: process.env.DATABASE_USER ?? 'sa',
  password: process.env.DATABASE_PASSWORD ?? 'YourStrong@Passw0rd',
  database: process.env.DATABASE_NAME ?? 'aivacol_fleet',
  entities: [User, Brand, FleetModel, Vehicle],
  migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
  synchronize: false,
  migrationsRun: false,
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
});
