import { IsIn } from 'class-validator';
import type { PaymentResult } from '../../domain/ports/services/payments.port.js';

export class ConfirmTestPaymentDto {
  @IsIn(['aprobado', 'rechazado'])
  resultado!: PaymentResult;
}
