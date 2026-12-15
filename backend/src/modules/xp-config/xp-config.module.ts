import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { XpConfig, XpConfigSchema } from './schema/xp-config.schema';
import { XpConfigController } from './xp-config.controller';
import { XpConfigService } from './xp-config.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: XpConfig.name, schema: XpConfigSchema },
    ]),
  ],
  controllers: [XpConfigController],
  providers: [XpConfigService],
  exports: [XpConfigService],
})
export class XpConfigModule {}
