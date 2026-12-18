/**
 * Provider adapter interface for mobile money providers.
 * In production, each provider (Zaad, eDahab) would have its own adapter.
 * For development, we use the DemoProviderAdapter.
 */
export interface ExchangeRequest {
  transactionId: string;
  sourceWallet: string;
  destinationWallet: string;
  sourcePhone: string;
  destinationPhone: string;
  sourceAmount: number;  // Minor units
  destinationAmount: number;  // Minor units
}

export interface ExchangeResult {
  success: boolean;
  providerReference?: string;
  errorMessage?: string;
  requiresReconciliation?: boolean;
}

export interface ProviderAdapter {
  /**
   * Execute a money exchange between two wallets.
   * This must NEVER be called without proper authorization.
   * Returns a result indicating success, failure, or need for reconciliation.
   */
  executeExchange(request: ExchangeRequest): Promise<ExchangeResult>;

  /**
   * Check the status of a previous exchange request.
   * Used for reconciliation of uncertain transactions.
   */
  checkStatus(transactionId: string): Promise<ExchangeResult>;

  /**
   * Get the provider name for logging and display.
   */
  getProviderName(): string;
}
