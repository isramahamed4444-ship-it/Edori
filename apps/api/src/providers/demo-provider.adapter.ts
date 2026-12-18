import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { ProviderAdapter, ExchangeRequest, ExchangeResult } from './provider.interface';

/**
 * DEMO provider adapter that simulates mobile money exchange.
 *
 * ⚠ THIS ADAPTER NEVER MOVES REAL MONEY.
 * It simulates provider responses with configurable delays and outcomes.
 *
 * In production, this would be replaced by real ZaadAdapter and EDahabAdapter
 * implementations that communicate with the actual provider APIs.
 */
@Injectable()
export class DemoProviderAdapter implements ProviderAdapter {
  private simulatedDelay = 1500; // ms
  private failureRate = 0; // 0% failure rate by default (set > 0 for testing)

  async executeExchange(request: ExchangeRequest): Promise<ExchangeResult> {
    console.log(`\n💸 [DEMO PROVIDER] Processing exchange:`);
    console.log(`   Transaction: ${request.transactionId}`);
    console.log(`   ${request.sourceWallet} (${request.sourcePhone}) → ${request.destinationWallet} (${request.destinationPhone})`);
    console.log(`   Source Amount: $${(request.sourceAmount / 100).toFixed(2)}`);
    console.log(`   Destination Amount: $${(request.destinationAmount / 100).toFixed(2)}`);
    console.log(`   ⚠ NO REAL MONEY IS BEING MOVED`);

    // Simulate processing delay
    await this.delay(this.simulatedDelay);

    // Simulate random failures for testing
    if (Math.random() < this.failureRate) {
      console.log(`   ❌ [DEMO] Simulated failure`);
      return {
        success: false,
        errorMessage: '[DEMO] Simulated provider failure for testing',
        requiresReconciliation: false,
      };
    }

    const providerReference = `DEMO-${uuidv4().substring(0, 8).toUpperCase()}`;
    console.log(`   ✅ [DEMO] Exchange completed. Ref: ${providerReference}\n`);

    return {
      success: true,
      providerReference,
    };
  }

  async checkStatus(transactionId: string): Promise<ExchangeResult> {
    console.log(`🔍 [DEMO PROVIDER] Checking status for: ${transactionId}`);

    await this.delay(500);

    return {
      success: true,
      providerReference: `DEMO-CHECK-${transactionId.substring(0, 8).toUpperCase()}`,
    };
  }

  getProviderName(): string {
    return 'Demo Provider (No Real Money Movement)';
  }

  /**
   * Configure the demo provider behavior (for testing)
   */
  setSimulatedDelay(ms: number) {
    this.simulatedDelay = ms;
  }

  setFailureRate(rate: number) {
    this.failureRate = Math.min(1, Math.max(0, rate));
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
