import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { JwtUser } from '../../../common/interfaces/jwt-user.interface';
import { PaginatedResult } from '../../../common/interfaces/paginated-result.interface';
import { ParseUuidPipe } from '../../../common/pipes/parse-uuid.pipe';
import { CreateModelDto } from '../dto/create-model.dto';
import { ModelResponseDto } from '../dto/model-response.dto';
import { UpdateModelDto } from '../dto/update-model.dto';
import { ModelsService } from '../services/models.service';

@ApiTags('models')
@ApiBearerAuth()
@Controller('models')
export class ModelsController {
  constructor(private readonly modelsService: ModelsService) {}

  @Post()
  @ApiCreatedResponse({ type: ModelResponseDto })
  create(
    @Body() dto: CreateModelDto,
    @CurrentUser() user: JwtUser,
  ): Promise<ModelResponseDto> {
    return this.modelsService.create(dto, user);
  }

  @Get()
  @ApiOkResponse({ type: ModelResponseDto, isArray: true })
  findAll(@Query() query: PaginationQueryDto): Promise<PaginatedResult<ModelResponseDto>> {
    return this.modelsService.findAll(query);
  }

  @Get(':id')
  @ApiOkResponse({ type: ModelResponseDto })
  findOne(@Param('id', ParseUuidPipe) id: string): Promise<ModelResponseDto> {
    return this.modelsService.findOne(id);
  }

  @Patch(':id')
  @ApiOkResponse({ type: ModelResponseDto })
  update(
    @Param('id', ParseUuidPipe) id: string,
    @Body() dto: UpdateModelDto,
  ): Promise<ModelResponseDto> {
    return this.modelsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseUuidPipe) id: string): Promise<void> {
    return this.modelsService.remove(id);
  }
}
