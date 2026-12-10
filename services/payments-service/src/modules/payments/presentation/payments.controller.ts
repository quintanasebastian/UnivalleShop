import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { IsIn, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';
import { InternalTokenGuard } from '../../../shared/presentation/internal-token.guard.js';
import { GetPaymentByOrder } from '../application/get-payment-by-order.use-case.js';
import { InitiatePayment } from '../application/initiate-payment.use-case.js';
import { RecordTestPayment } from '../application/record-test-payment.use-case.js';
import {
  PAYMENT_METHODS,
  PAYMENT_RESULTS,
  PaymentAmountConflictError,
  PaymentNotFoundError,
} from '../domain/payment.js';
import type { PaymentMethod, PaymentResult } from '../domain/payment.js';

class InitiatePaymentDto {
  @Matches(/^[a-f0-9]{24}$/i)
  pedidoId!: string;

  @IsInt()
  @Min(0)
  @Max(Number.MAX_SAFE_INTEGER)
  montoCentavos!: number;

  @IsOptional()
  @IsIn(PAYMENT_METHODS)
  metodo?: PaymentMethod;
}

class PaymentDto {
  @Matches(/^[a-f0-9]{24}$/i)
  pedidoId!: string;

  @IsInt()
  @Min(0)
  @Max(Number.MAX_SAFE_INTEGER)
  montoCentavos!: number;

  @IsIn(PAYMENT_RESULTS)
  resultado!: PaymentResult;

  @IsOptional()
  @IsIn(PAYMENT_METHODS)
  metodo?: PaymentMethod;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  detalle?: string;
}

@Controller()
export class PaymentsController {
  constructor(
    private readonly payments: RecordTestPayment,
    private readonly initiatePayment: InitiatePayment,
    private readonly getPaymentByOrder: GetPaymentByOrder,
  ) {}

  @Get('health')
  health() {
    return { ok: true };
  }

  @Post('pagos/iniciar')
  @UseGuards(InternalTokenGuard)
  @HttpCode(200)
  async initiate(@Body() dto: InitiatePaymentDto) {
    try {
      return await this.initiatePayment.execute(dto);
    } catch (error) {
      if (error instanceof PaymentAmountConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  @Get('pagos/:pedidoId')
  @UseGuards(InternalTokenGuard)
  async findByOrder(@Param('pedidoId') pedidoId: string) {
    if (!/^[a-f0-9]{24}$/i.test(pedidoId)) {
      throw new BadRequestException('El identificador del pedido no es válido.');
    }
    try {
      return await this.getPaymentByOrder.execute(pedidoId);
    } catch (error) {
      if (error instanceof PaymentNotFoundError) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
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
