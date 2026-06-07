import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Not, Repository } from 'typeorm';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { Brand } from '../entities/brand.entity';

@Injectable()
export class BrandsRepository {
  constructor(
    @InjectRepository(Brand)
    private readonly repository: Repository<Brand>,
  ) {}

  create(data: DeepPartial<Brand>): Brand {
    return this.repository.create(data);
  }

  save(brand: Brand): Promise<Brand> {
    return this.repository.save(brand);
  }

  remove(brand: Brand): Promise<Brand> {
    return this.repository.remove(brand);
  }

  findById(id: string): Promise<Brand | null> {
    return this.repository.findOne({
      where: { id },
      relations: {
        createdBy: true,
        models: true,
      },
    });
  }

  findByName(name: string): Promise<Brand | null> {
    return this.repository.findOne({ where: { name } });
  }

  findByNameExcludingId(name: string, id: string): Promise<Brand | null> {
    return this.repository.findOne({ where: { name, id: Not(id) } });
  }

  findAndCount(query: PaginationQueryDto): Promise<[Brand[], number]> {
    return this.repository.findAndCount({
      order: { created_at: 'DESC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
      relations: {
        createdBy: true,
      },
    });
  }
}
