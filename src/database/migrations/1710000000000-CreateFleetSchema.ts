import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateFleetSchema1710000000000 implements MigrationInterface {
  name = 'CreateFleetSchema1710000000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'uniqueidentifier',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'uuid',
            default: 'NEWID()',
          },
          { name: 'nickname', type: 'varchar', length: '60', isUnique: true },
          { name: 'name', type: 'varchar', length: '120' },
          { name: 'email', type: 'varchar', length: '160', isUnique: true },
          { name: 'password', type: 'varchar', length: '255' },
          { name: 'created_at', type: 'datetime2', default: 'GETDATE()' },
          { name: 'updated_at', type: 'datetime2', default: 'GETDATE()' },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: 'brands',
        columns: [
          {
            name: 'id',
            type: 'uniqueidentifier',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'uuid',
            default: 'NEWID()',
          },
          { name: 'name', type: 'varchar', length: '120', isUnique: true },
          { name: 'created_at', type: 'datetime2', default: 'GETDATE()' },
          { name: 'updated_at', type: 'datetime2', default: 'GETDATE()' },
          { name: 'created_by', type: 'uniqueidentifier' },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: 'models',
        columns: [
          {
            name: 'id',
            type: 'uniqueidentifier',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'uuid',
            default: 'NEWID()',
          },
          { name: 'name', type: 'varchar', length: '120', isUnique: true },
          { name: 'brand_id', type: 'uniqueidentifier', isNullable: true },
          { name: 'created_at', type: 'datetime2', default: 'GETDATE()' },
          { name: 'updated_at', type: 'datetime2', default: 'GETDATE()' },
          { name: 'created_by', type: 'uniqueidentifier' },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: 'vehicles',
        columns: [
          {
            name: 'id',
            type: 'uniqueidentifier',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'uuid',
            default: 'NEWID()',
          },
          { name: 'license_plate', type: 'varchar', length: '12', isUnique: true },
          { name: 'chassis', type: 'varchar', length: '40', isUnique: true },
          { name: 'renavam', type: 'varchar', length: '20', isUnique: true },
          { name: 'year', type: 'int' },
          { name: 'model_id', type: 'uniqueidentifier' },
          { name: 'created_at', type: 'datetime2', default: 'GETDATE()' },
          { name: 'updated_at', type: 'datetime2', default: 'GETDATE()' },
          { name: 'created_by', type: 'uniqueidentifier' },
        ],
      }),
      true,
    );

    await queryRunner.createForeignKey(
      'brands',
      new TableForeignKey({
        columnNames: ['created_by'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'NO ACTION',
      }),
    );

    await queryRunner.createForeignKey(
      'models',
      new TableForeignKey({
        columnNames: ['brand_id'],
        referencedTableName: 'brands',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
      }),
    );

    await queryRunner.createForeignKey(
      'models',
      new TableForeignKey({
        columnNames: ['created_by'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'NO ACTION',
      }),
    );

    await queryRunner.createForeignKey(
      'vehicles',
      new TableForeignKey({
        columnNames: ['model_id'],
        referencedTableName: 'models',
        referencedColumnNames: ['id'],
        onDelete: 'NO ACTION',
      }),
    );

    await queryRunner.createForeignKey(
      'vehicles',
      new TableForeignKey({
        columnNames: ['created_by'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'NO ACTION',
      }),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('vehicles', true);
    await queryRunner.dropTable('models', true);
    await queryRunner.dropTable('brands', true);
    await queryRunner.dropTable('users', true);
  }
}
