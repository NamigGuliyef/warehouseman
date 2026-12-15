import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Payment, PaymentSchema } from '../payments/schema/payment.schema';
import { CvsController } from './cvs.controller';
import { CvsService } from './cvs.service';
import { Cv, CvSchema } from './schema/cv.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Cv.name, schema: CvSchema },
      { name: Payment.name, schema: PaymentSchema },
    ]),
  ],
  controllers: [CvsController],
  providers: [CvsService],
  exports: [CvsService, MongooseModule],
})
export class CvsModule {}
