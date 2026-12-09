import { BadRequestException, Controller, Get, Query, ServiceUnavailableException, UseGuards } from '@nestjs/common';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsIn, IsNumber, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { InternalTokenGuard } from '../../../shared/presentation/internal-token.guard.js';
import { SearchProducts } from '../application/search-products.use-case.js';
import { CatalogUnavailableError, InvalidPriceRangeError, categories, sortOptions } from '../domain/search.js';
import type { SearchQuery, Sort } from '../domain/search.js';

class SearchDto implements SearchQuery {
  @IsOptional()
  @IsString()
  @MaxLength(150)
  q?: string;

  @IsOptional()
  @IsIn(categories)
  categoria?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minimo?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maximo?: number;

  @IsOptional()
  @Transform(({ value }) => value === 'true' ? true : value === 'false' ? false : value)
  @IsBoolean()
  disponibles?: boolean;

  @IsOptional()
  @IsIn(sortOptions)
  orden?: Sort;
}

@Controller()
export class SearchController {
  constructor(private readonly search: SearchProducts) {}

  @Get('health')
  health() {
    return { ok: true };
  }

  @Get('busqueda')
  @UseGuards(InternalTokenGuard)
  async find(@Query() query: SearchDto) {
    try {
      return await this.search.execute(query);
    } catch (error) {
      if (error instanceof InvalidPriceRangeError) throw new BadRequestException(error.message);
      if (error instanceof CatalogUnavailableError) throw new ServiceUnavailableException(error.message);
      throw error;
    }
  }
}
