import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { JwtUser } from '../../../common/interfaces/jwt-user.interface';
import { PaginatedResult } from '../../../common/interfaces/paginated-result.interface';
import { createPaginatedResult } from '../../../common/utils/pagination.util';
import { Brand } from '../../brands/entities/brand.entity';
import { BrandsService } from '../../brands/services/brands.service';
import { User } from '../../users/entities/user.entity';
import { CreateModelDto } from '../dto/create-model.dto';
import { ModelResponseDto } from '../dto/model-response.dto';
import { UpdateModelDto } from '../dto/update-model.dto';
import { FleetModel } from '../entities/model.entity';
import { ModelsRepository } from '../repositories/models.repository';

@Injectable()
export class ModelsService {
  constructor(
    private readonly modelsRepository: ModelsRepository,
    private readonly brandsService: BrandsService,
  ) {}

  async create(dto: CreateModelDto, user: JwtUser): Promise<ModelResponseDto> {
    await this.ensureNameAvailable(dto.name);
    const brand = dto.brand_id ? await this.brandsService.findEntityById(dto.brand_id) : null;

    const model = this.modelsRepository.create({
      name: dto.name.trim(),
      brand,
      createdBy: { id: user.sub } as User,
    });

    const saved = await this.modelsRepository.save(model);
    return ModelResponseDto.fromEntity(saved);
  }

  async findAll(query: PaginationQueryDto): Promise<PaginatedResult<ModelResponseDto>> {
    const [models, total] = await this.modelsRepository.findAndCount(query);
    return createPaginatedResult(
      models.map((model) => ModelResponseDto.fromEntity(model)),
      query.page,
      query.limit,
      total,
    );
  }

  async findOne(id: string): Promise<ModelResponseDto> {
    const model = await this.findEntityById(id);
    return ModelResponseDto.fromEntity(model);
  }

  async findEntityById(id: string): Promise<FleetModel> {
    const model = await this.modelsRepository.findById(id);

    if (!model) {
      throw new NotFoundException('Model not found');
    }

    return model;
  }

  async update(id: string, dto: UpdateModelDto): Promise<ModelResponseDto> {
    const model = await this.findEntityById(id);

    if (dto.name) {
      const conflict = await this.modelsRepository.findByNameExcludingId(dto.name, id);
      if (conflict) {
        throw new ConflictException('Model name already exists');
      }
      model.name = dto.name.trim();
    }

    if (dto.brand_id !== undefined) {
      model.brand = dto.brand_id
        ? ((await this.brandsService.findEntityById(dto.brand_id)) as Brand)
        : null;
    }

    const saved = await this.modelsRepository.save(model);
    return ModelResponseDto.fromEntity(saved);
  }

  async remove(id: string): Promise<void> {
    const model = await this.findEntityById(id);
    await this.modelsRepository.remove(model);
  }

  private async ensureNameAvailable(name: string): Promise<void> {
    const exists = await this.modelsRepository.findByName(name);

    if (exists) {
      throw new ConflictException('Model name already exists');
    }
  }
}
