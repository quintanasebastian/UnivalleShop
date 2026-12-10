import { IsIn } from 'class-validator';

import { ORDER_STATUSES } from '../../domain/aggregates/order.aggregate.js';
import type { OrderStatus } from '../../domain/aggregates/order.aggregate.js';

export class ChangeOrderStatusDto {
  @IsIn([...ORDER_STATUSES])
  estado!: OrderStatus;
}
