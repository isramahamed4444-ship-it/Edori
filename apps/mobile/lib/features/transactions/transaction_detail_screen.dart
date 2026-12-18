import 'package:flutter/material.dart';
import '../../core/theme/app_theme.dart';
import '../../core/network/api_client.dart';
import '../../core/network/api_endpoints.dart';
import '../../core/models/transaction_model.dart';
import '../../core/utils/currency_formatter.dart';
import '../../shared/widgets/demo_badge.dart';

class TransactionDetailScreen extends StatefulWidget {
  final String transactionId;

  const TransactionDetailScreen({super.key, required this.transactionId});

  @override
  State<TransactionDetailScreen> createState() => _TransactionDetailScreenState();
}

class _TransactionDetailScreenState extends State<TransactionDetailScreen> {
  TransactionModel? _tx;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _fetchDetail();
  }

  Future<void> _fetchDetail() async {
    try {
      final res = await ApiClient().dio.get(ApiEndpoints.transactionDetail(widget.transactionId));
      setState(() {
        _tx = TransactionModel.fromJson(res.data);
        _isLoading = false;
      });
    } catch (_) {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Scaffold(
        body: Center(child: CircularProgressIndicator(color: AppTheme.primary)),
      );
    }

    if (_tx == null) {
      return Scaffold(
        appBar: AppBar(),
        body: const Center(child: Text('Transaction record not found')),
      );
    }

    final tx = _tx!;

    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        title: const Text('Transaction Details'),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 20.0, vertical: 12.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const DemoBadge(),
              const SizedBox(height: 20),

              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: AppTheme.border),
                ),
                child: Column(
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text('Status', style: TextStyle(color: AppTheme.secondaryText, fontSize: 13)),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                          decoration: BoxDecoration(
                            color: tx.status == 'COMPLETED' ? const Color(0xFFE8F5E9) : const Color(0xFFFFF3E0),
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Text(
                            tx.status,
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w800,
                              color: tx.status == 'COMPLETED' ? AppTheme.success : AppTheme.warning,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const Divider(height: 28, color: AppTheme.border),
                    _row('Transaction ID', tx.id, mono: true),
                    const SizedBox(height: 12),
                    _row('Source Wallet', '${tx.sourceWallet} (${tx.sourcePhone})'),
                    const SizedBox(height: 12),
                    _row('Destination Wallet', '${tx.destinationWallet} (${tx.destinationPhone})'),
                    const SizedBox(height: 12),
                    _row('Source Debited', CurrencyFormatter.formatCents(tx.sourceAmount)),
                    const SizedBox(height: 12),
                    _row('Fee Charged', CurrencyFormatter.formatCents(tx.feeAmount)),
                    const SizedBox(height: 12),
                    _row('Recipient Credited', CurrencyFormatter.formatCents(tx.destinationAmount), isSuccess: true),
                    const SizedBox(height: 12),
                    _row('Created At', tx.createdAt.toLocal().toString().split('.')[0]),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _row(String label, String value, {bool mono = false, bool isSuccess = false}) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(label, style: const TextStyle(fontSize: 12, color: AppTheme.secondaryText)),
        Flexible(
          child: Text(
            value,
            style: TextStyle(
              fontSize: 12,
              fontWeight: isSuccess ? FontWeight.w900 : FontWeight.w700,
              color: isSuccess ? AppTheme.success : AppTheme.primaryText,
              fontFamily: mono ? 'Courier' : null,
            ),
            textAlign: TextAlign.right,
          ),
        ),
      ],
    );
  }
}
