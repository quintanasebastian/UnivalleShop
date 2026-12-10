import { Type } from 'class-transformer';
import { IsInt, IsOptional, Matches, Max, Min } from 'class-validator';

import { MAX_STOCK_MOVEMENT } from '../../domain/aggregates/product.aggregate.js';

export class AdjustStockDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_STOCK_MOVEMENT)
  cantidad!: number;
}

export class RestoreStockDto extends AdjustStockDto {
  @IsOptional()
  @Matches(/^pedido:[a-f0-9]{24}$/i)
  referencia?: string;
}
