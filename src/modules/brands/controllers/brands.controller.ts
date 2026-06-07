import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { JwtUser } from '../../../common/interfaces/jwt-user.interface';
import { PaginatedResult } from '../../../common/interfaces/paginated-result.interface';
import { ParseUuidPipe } from '../../../common/pipes/parse-uuid.pipe';
import { BrandResponseDto } from '../dto/brand-response.dto';
import { CreateBrandDto } from '../dto/create-brand.dto';
import { UpdateBrandDto } from '../dto/update-brand.dto';
import { BrandsService } from '../services/brands.service';

@ApiTags('brands')
@ApiBearerAuth()
@Controller('brands')
export class BrandsController {
  constructor(private readonly brandsService: BrandsService) {}

  @Post()
  @ApiCreatedResponse({ type: BrandResponseDto })
  create(
    @Body() dto: CreateBrandDto,
    @CurrentUser() user: JwtUser,
  ): Promise<BrandResponseDto> {
    return this.brandsService.create(dto, user);
  }

  @Get()
  @ApiOkResponse({ type: BrandResponseDto, isArray: true })
  findAll(@Query() query: PaginationQueryDto): Promise<PaginatedResult<BrandResponseDto>> {
    return this.brandsService.findAll(query);
  }

  @Get(':id')
  @ApiOkResponse({ type: BrandResponseDto })
  findOne(@Param('id', ParseUuidPipe) id: string): Promise<BrandResponseDto> {
    return this.brandsService.findOne(id);
  }

  @Patch(':id')
  @ApiOkResponse({ type: BrandResponseDto })
  update(
    @Param('id', ParseUuidPipe) id: string,
    @Body() dto: UpdateBrandDto,
  ): Promise<BrandResponseDto> {
    return this.brandsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseUuidPipe) id: string): Promise<void> {
    return this.brandsService.remove(id);
  }
}
