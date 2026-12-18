import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:uuid/uuid.dart';
import '../../core/theme/app_theme.dart';
import '../../core/network/api_client.dart';
import '../../core/network/api_endpoints.dart';
import '../../core/models/quote_model.dart';
import 'package:dio/dio.dart';
import '../../core/models/transaction_model.dart';

class ProcessingScreen extends ConsumerStatefulWidget {
  final QuoteModel quote;
  final String sourcePhone;
  final String destPhone;

  const ProcessingScreen({
    super.key,
    required this.quote,
    required this.sourcePhone,
    required this.destPhone,
  });

  @override
  ConsumerState<ProcessingScreen> createState() => _ProcessingScreenState();
}

class _ProcessingScreenState extends ConsumerState<ProcessingScreen> {
  String _statusMessage = 'Connecting to Provider Gateway...';

  @override
  void initState() {
    super.initState();
    _executeTransaction();
  }

  Future<void> _executeTransaction() async {
    final idempotencyKey = const Uuid().v4();

    await Future.delayed(const Duration(milliseconds: 600));
    if (mounted) {
      setState(() => _statusMessage = 'Requesting ${widget.quote.sourceWallet} debit authorization...');
    }

    try {
      final res = await ApiClient().dio.post(
        ApiEndpoints.transactions,
        data: {
          'quoteId': widget.quote.quoteId,
          'idempotencyKey': idempotencyKey,
        },
      );

      if (mounted) {
        setState(() => _statusMessage = 'Settling ${widget.quote.destinationWallet} recipient credit...');
      }
      await Future.delayed(const Duration(milliseconds: 700));

      final tx = TransactionModel.fromJson(res.data);
      if (mounted) {
        context.go('/receipt', extra: tx);
      }
    } on DioException catch (e) {
      if (mounted) {
        final error = e.response?.data?['message']?.toString() ?? 'Transaction could not be completed.';
        _showFailureDialog(error);
      }
    } catch (_) {
      if (mounted) {
        _showFailureDialog('An unexpected communication error occurred.');
      }
    }
  }

  void _showFailureDialog(String error) {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => AlertDialog(
        title: const Text('Exchange Failed'),
        content: Text(error),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.pop(ctx);
              context.go('/home');
            },
            child: const Text('Return to Home'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false, // Prevent back during critical money movement
      child: Scaffold(
        backgroundColor: AppTheme.background,
        body: Center(
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 32.0),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Container(
                  width: 90,
                  height: 90,
                  decoration: BoxDecoration(
                    color: Colors.white,
                    shape: BoxShape.circle,
                    boxShadow: [
                      BoxShadow(
                        color: AppTheme.primary.withValues(alpha: 0.15),
                        blurRadius: 20,
                        offset: const Offset(0, 8),
                      ),
                    ],
                  ),
                  child: const Center(
                    child: CircularProgressIndicator(
                      strokeWidth: 3.5,
                      color: AppTheme.primary,
                    ),
                  ),
                ),
                const SizedBox(height: 32),
                const Text(
                  'Processing Exchange',
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.w900,
                    color: AppTheme.primaryText,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  _statusMessage,
                  style: const TextStyle(
                    fontSize: 13,
                    color: AppTheme.secondaryText,
                    fontWeight: FontWeight.w500,
                  ),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 24),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                  decoration: BoxDecoration(
                    color: const Color(0xFFFEF3C7),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: const Text(
                    'Simulated Demo Provider Active',
                    style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: Color(0xFF92400E)),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
