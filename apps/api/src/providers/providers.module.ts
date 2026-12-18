import { Module } from '@nestjs/common';
import { DemoProviderAdapter } from './demo-provider.adapter';

@Module({
  providers: [DemoProviderAdapter],
  exports: [DemoProviderAdapter],
})
export class ProvidersModule {}
