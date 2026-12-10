import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import type { PaymentMethod, PaymentResult } from '../../domain/ports/services/payments.port.js';

export class ConfirmTestPaymentDto {
  @IsIn(['aprobado', 'rechazado'])
  resultado!: PaymentResult;

  @IsOptional()
  @IsIn(['tarjeta', 'pse', 'nequi', 'efectivo', 'simulado'])
  metodo?: PaymentMethod;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  detalle?: string;
}
