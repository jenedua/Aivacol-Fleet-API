import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { FleetModel } from '../../models/entities/model.entity';
import { User } from '../../users/entities/user.entity';

@Entity({ name: 'vehicles' })
export class Vehicle {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 12, unique: true })
  license_plate: string;

  @Column({ type: 'varchar', length: 40, unique: true })
  chassis: string;

  @Column({ type: 'varchar', length: 20, unique: true })
  renavam: string;

  @Column({ type: 'int' })
  year: number;

  @ManyToOne(() => FleetModel, (model) => model.vehicles, { nullable: false, onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'model_id' })
  model: FleetModel;

  @CreateDateColumn({ name: 'created_at', type: 'datetime2' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime2' })
  updated_at: Date;

  @ManyToOne(() => User, { nullable: false, onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'created_by' })
  createdBy: User;
}
