import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { JwtUser } from '../../../common/interfaces/jwt-user.interface';
import { PaginatedResult } from '../../../common/interfaces/paginated-result.interface';
import { createPaginatedResult } from '../../../common/utils/pagination.util';
import { User } from '../../users/entities/user.entity';
import { BrandResponseDto } from '../dto/brand-response.dto';
import { CreateBrandDto } from '../dto/create-brand.dto';
import { UpdateBrandDto } from '../dto/update-brand.dto';
import { Brand } from '../entities/brand.entity';
import { BrandsRepository } from '../repositories/brands.repository';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

@Injectable()
export class BrandsService {
  constructor(private readonly brandsRepository: BrandsRepository) {}

  async create(dto: CreateBrandDto, user: JwtUser): Promise<BrandResponseDto> {
    await this.ensureNameAvailable(dto.name);

    const brand = this.brandsRepository.create({
      name: dto.name.trim(),
      createdBy: { id: user.sub } as User,
    });

    const saved = await this.brandsRepository.save(brand);
    return BrandResponseDto.fromEntity(saved);
  }

  async findAll(query: PaginationQueryDto): Promise<PaginatedResult<BrandResponseDto>> {
    const [brands, total] = await this.brandsRepository.findAndCount(query);
    return createPaginatedResult(
      brands.map((brand) => BrandResponseDto.fromEntity(brand)),
      query.page,
      query.limit,
      total,
    );
  }

  async findOne(id: string): Promise<BrandResponseDto> {
    const brand = await this.findEntityById(id);
    return BrandResponseDto.fromEntity(brand);
  }

  async findEntityById(id: string): Promise<Brand> {
    const brand = await this.brandsRepository.findById(id);

    if (!brand) {
      throw new NotFoundException('Brand not found');
    }

    return brand;
  }

  async update(id: string, dto: UpdateBrandDto): Promise<BrandResponseDto> {
    const brand = await this.findEntityById(id);

    if (dto.name) {
      const conflict = await this.brandsRepository.findByNameExcludingId(dto.name, id);
      if (conflict) {
        throw new ConflictException('Brand name already exists');
      }
      brand.name = dto.name.trim();
    }

    const saved = await this.brandsRepository.save(brand);
    return BrandResponseDto.fromEntity(saved);
  }

  async remove(id: string): Promise<void> {
    const brand = await this.findEntityById(id);
    await this.brandsRepository.remove(brand);
  }

  private async ensureNameAvailable(name: string): Promise<void> {
    const exists = await this.brandsRepository.findByName(name);

    if (exists) {
      throw new ConflictException('Brand name already exists');
    }
  }
}
