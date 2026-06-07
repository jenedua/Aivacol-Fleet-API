import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Not, Repository } from 'typeorm';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { FleetModel } from '../entities/model.entity';

@Injectable()
export class ModelsRepository {
  constructor(
    @InjectRepository(FleetModel)
    private readonly repository: Repository<FleetModel>,
  ) {}

  create(data: DeepPartial<FleetModel>): FleetModel {
    return this.repository.create(data);
  }

  save(model: FleetModel): Promise<FleetModel> {
    return this.repository.save(model);
  }

  remove(model: FleetModel): Promise<FleetModel> {
    return this.repository.remove(model);
  }

  findById(id: string): Promise<FleetModel | null> {
    return this.repository.findOne({
      where: { id },
      relations: {
        brand: true,
        createdBy: true,
      },
    });
  }

  findByName(name: string): Promise<FleetModel | null> {
    return this.repository.findOne({ where: { name } });
  }

  findByNameExcludingId(name: string, id: string): Promise<FleetModel | null> {
    return this.repository.findOne({ where: { name, id: Not(id) } });
  }

  findAndCount(query: PaginationQueryDto): Promise<[FleetModel[], number]> {
    return this.repository.findAndCount({
      order: { created_at: 'DESC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
      relations: {
        brand: true,
        createdBy: true,
      },
    });
  }
}
