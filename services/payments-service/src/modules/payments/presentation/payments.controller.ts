import { Body, ConflictException, Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import { IsIn, IsInt, Matches, Max, Min } from 'class-validator';
import { InternalTokenGuard } from '../../../shared/presentation/internal-token.guard.js';
import { RecordTestPayment } from '../application/record-test-payment.use-case.js';
import { PaymentAmountConflictError } from '../domain/payment.js';
import type { Payment, PaymentResult } from '../domain/payment.js';

class PaymentDto implements Payment {
  @Matches(/^[a-f0-9]{24}$/i)
  pedidoId!: string;

  @IsInt()
  @Min(0)
  @Max(Number.MAX_SAFE_INTEGER)
  montoCentavos!: number;

  @IsIn(['aprobado', 'rechazado'])
  resultado!: PaymentResult;
}

@Controller()
export class PaymentsController {
  constructor(private readonly payments: RecordTestPayment) {}

  @Get('health')
  health() {
    return { ok: true };
  }

  @Post('pagos')
  @UseGuards(InternalTokenGuard)
  @HttpCode(200)
  async record(@Body() payment: PaymentDto) {
    try {
      return await this.payments.execute(payment);
    } catch (error) {
      if (error instanceof PaymentAmountConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }
}
