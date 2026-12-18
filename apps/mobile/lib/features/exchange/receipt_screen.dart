import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_theme.dart';
import '../../core/models/transaction_model.dart';
import '../../core/utils/currency_formatter.dart';
import '../../shared/widgets/custom_button.dart';
import '../../shared/widgets/demo_badge.dart';

class ReceiptScreen extends StatelessWidget {
  final TransactionModel transaction;

  const ReceiptScreen({super.key, required this.transaction});

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, result) {
        if (!didPop) {
          context.go('/home');
        }
      },
      child: Scaffold(
        backgroundColor: AppTheme.background,
        appBar: AppBar(
          title: const Text('Transfer Receipt'),
          automaticallyImplyLeading: false,
          actions: [
            IconButton(
              icon: const Icon(Icons.close_rounded),
              onPressed: () => context.go('/home'),
            ),
          ],
        ),
        body: SafeArea(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 20.0, vertical: 12.0),
            child: Column(
              children: [
                const DemoBadge(),
                const SizedBox(height: 20),

                // Success Header
                Container(
                  width: 72,
                  height: 72,
                  decoration: const BoxDecoration(
                    color: Color(0xFFE8F5E9),
                    shape: BoxShape.circle,
                  ),
                  child: const Center(
                    child: Icon(Icons.check_rounded, size: 44, color: AppTheme.success),
                  ),
                ),
                const SizedBox(height: 16),
                const Text(
                  'Exchange Completed',
                  style: TextStyle(
                    fontSize: 22,
                    fontWeight: FontWeight.w900,
                    color: AppTheme.primaryText,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  'Settled on ${transaction.completedAt != null ? transaction.completedAt!.toLocal().toString().split('.')[0] : "Just now"}',
                  style: const TextStyle(fontSize: 12, color: AppTheme.secondaryText),
                ),

                const SizedBox(height: 24),

                // Receipt Slip
                Container(
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: AppTheme.border),
                  ),
                  child: Column(
                    children: [
                      _buildReceiptRow('Transaction ID', transaction.id.length >= 12 ? transaction.id.substring(0, 12) : transaction.id, isMono: true),
                      const SizedBox(height: 12),
                      _buildReceiptRow('Provider Ref', transaction.providerRef ?? 'DEMO-99120', isMono: true),
                      const Divider(height: 28, color: AppTheme.border),

                      _buildReceiptRow('Source Wallet', '${transaction.sourceWallet} (${transaction.sourcePhone})'),
                      const SizedBox(height: 12),
                      _buildReceiptRow('Destination Wallet', '${transaction.destinationWallet} (${transaction.destinationPhone})'),
                      const Divider(height: 28, color: AppTheme.border),

                      _buildReceiptRow('Gross Sent', CurrencyFormatter.formatCents(transaction.sourceAmount)),
                      const SizedBox(height: 12),
                      _buildReceiptRow('Service Fee', CurrencyFormatter.formatCents(transaction.feeAmount)),
                      const Divider(height: 28, color: AppTheme.border),

                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text(
                            'Recipient Credited',
                            style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: AppTheme.primaryText),
                          ),
                          Text(
                            CurrencyFormatter.formatCents(transaction.destinationAmount),
                            style: const TextStyle(
                              fontSize: 20,
                              fontWeight: FontWeight.w900,
                              color: AppTheme.success,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 28),

                CustomButton(
                  text: 'Done',
                  onPressed: () => context.go('/home'),
                ),
                const SizedBox(height: 12),
                CustomButton(
                  text: 'View in Transaction History',
                  isOutlined: true,
                  onPressed: () => context.push('/history'),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildReceiptRow(String label, String value, {bool isMono = false}) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(label, style: const TextStyle(fontSize: 12, color: AppTheme.secondaryText, fontWeight: FontWeight.w500)),
        Text(
          value,
          style: TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w700,
            color: AppTheme.primaryText,
            fontFamily: isMono ? 'Courier' : null,
          ),
        ),
      ],
    );
  }
}
