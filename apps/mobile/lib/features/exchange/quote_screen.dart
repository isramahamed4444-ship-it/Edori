import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_theme.dart';
import '../../core/l10n/app_translations.dart';
import '../../core/models/quote_model.dart';
import '../../core/utils/currency_formatter.dart';
import '../../shared/providers/auth_provider.dart';
import '../../shared/widgets/custom_button.dart';
import '../../shared/widgets/demo_badge.dart';

class QuoteScreen extends ConsumerStatefulWidget {
  final QuoteModel quote;

  const QuoteScreen({super.key, required this.quote});

  @override
  ConsumerState<QuoteScreen> createState() => _QuoteScreenState();
}

class _QuoteScreenState extends ConsumerState<QuoteScreen> {
  late int _remainingSeconds;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _remainingSeconds = widget.quote.expiresInSeconds;
    _startTimer();
  }

  void _startTimer() {
    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (_remainingSeconds > 0) {
        setState(() => _remainingSeconds--);
      } else {
        _timer?.cancel();
      }
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  void _confirmAndProcess() {
    final lang = ref.read(languageProvider);
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => _buildConfirmationSheet(ctx, lang),
    );
  }

  Widget _buildConfirmationSheet(BuildContext ctx, String lang) {
    final isZaadSource = widget.quote.sourceWallet == 'ZAAD';
    return Container(
      decoration: const BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      padding: const EdgeInsets.fromLTRB(24, 16, 24, 32),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Center(
            child: Container(
              width: 40,
              height: 4,
              decoration: BoxDecoration(
                color: AppTheme.border,
                borderRadius: BorderRadius.circular(2),
              ),
            ),
          ),
          const SizedBox(height: 20),
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: AppTheme.primary.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Icon(Icons.shield_outlined, color: AppTheme.primary, size: 24),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      lang == 'so' ? 'Xaqiiji Sarifka Lacagta' : 'Confirm Transfer',
                      style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: AppTheme.primaryText),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      lang == 'so' ? 'Hubi faahfaahinta ka hor inta aadan dirin' : 'Please review transfer details carefully',
                      style: const TextStyle(fontSize: 12, color: AppTheme.secondaryText),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 20),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppTheme.background,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppTheme.border),
            ),
            child: Column(
              children: [
                _buildSheetRow(
                  lang == 'so' ? 'Laga Jarayaa' : 'Debiting Source',
                  '${widget.quote.sourceWallet} (${widget.quote.sourcePhone ?? ""})',
                  color: isZaadSource ? AppTheme.zaadGreen : AppTheme.edahabRed,
                ),
                const SizedBox(height: 8),
                _buildSheetRow(
                  lang == 'so' ? 'Cadadka' : 'Gross Amount',
                  CurrencyFormatter.formatCents(widget.quote.sourceAmount),
                  isBold: true,
                ),
                const SizedBox(height: 8),
                _buildSheetRow(
                  lang == 'so' ? 'Kharashka' : 'Service Fee',
                  CurrencyFormatter.formatCents(widget.quote.feeAmount),
                  color: AppTheme.secondaryText,
                ),
                const Divider(height: 20, color: AppTheme.border),
                _buildSheetRow(
                  lang == 'so' ? 'Loo Dirayaa' : 'Crediting Recipient',
                  '${widget.quote.destinationWallet} (${widget.quote.destinationPhone ?? ""})',
                  color: !isZaadSource ? AppTheme.zaadGreen : AppTheme.edahabRed,
                ),
                const SizedBox(height: 8),
                _buildSheetRow(
                  lang == 'so' ? 'Wuxuu Helayaa' : 'Recipient Receives',
                  CurrencyFormatter.formatCents(widget.quote.destinationAmount),
                  isBold: true,
                  color: AppTheme.success,
                  fontSize: 16,
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              const Icon(Icons.info_outline_rounded, size: 16, color: AppTheme.warning),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  lang == 'so'
                      ? 'Sarifyada mobile money waa degdeg lamana laaban karo.'
                      : 'Mobile money transfers are instant and irreversible.',
                  style: const TextStyle(fontSize: 11, color: AppTheme.secondaryText, fontWeight: FontWeight.w500),
                ),
              ),
            ],
          ),
          const SizedBox(height: 24),
          CustomButton(
            text: lang == 'so' ? 'Xaqiiji oo Gudbi' : 'Confirm & Authorize',
            icon: Icons.lock_outline_rounded,
            onPressed: () {
              Navigator.pop(ctx);
              context.push('/processing', extra: {
                'quote': widget.quote,
                'sourcePhone': widget.quote.sourcePhone ?? '+252634100001',
                'destPhone': widget.quote.destinationPhone ?? '+252659887766',
              });
            },
          ),
          const SizedBox(height: 10),
          Center(
            child: TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: Text(
                lang == 'so' ? 'Dib u Noqo' : 'Cancel & Modify',
                style: const TextStyle(color: AppTheme.secondaryText, fontWeight: FontWeight.w600),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSheetRow(String label, String value, {bool isBold = false, Color? color, double fontSize = 13}) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(label, style: const TextStyle(fontSize: 12, color: AppTheme.secondaryText)),
        Text(
          value,
          style: TextStyle(
            fontSize: fontSize,
            fontWeight: isBold ? FontWeight.w800 : FontWeight.w600,
            color: color ?? AppTheme.primaryText,
          ),
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    final lang = ref.watch(languageProvider);
    final isExpired = _remainingSeconds <= 0;

    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        title: const Text('Exchange Quote'),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 20.0, vertical: 12.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const DemoBadge(),
              const SizedBox(height: 16),

              // Expiration Countdown Banner
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                decoration: BoxDecoration(
                  color: isExpired ? const Color(0xFFFEE2E2) : const Color(0xFFE0E7FF),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(
                    color: isExpired ? const Color(0xFFEF4444) : const Color(0xFF818CF8),
                  ),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: [
                        Icon(
                          isExpired ? Icons.timer_off_rounded : Icons.timer_rounded,
                          size: 18,
                          color: isExpired ? AppTheme.error : AppTheme.primary,
                        ),
                        const SizedBox(width: 8),
                        Text(
                          isExpired ? 'Quote Expired' : AppTranslations.get('quote_expires_in', lang),
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                            color: isExpired ? AppTheme.error : AppTheme.primary,
                          ),
                        ),
                      ],
                    ),
                    Text(
                      isExpired ? '0s' : '${_remainingSeconds}s',
                      style: TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w900,
                        color: isExpired ? AppTheme.error : AppTheme.primary,
                        fontFamily: 'Courier',
                      ),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 20),

              // Quote Breakdown Card
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: AppTheme.border),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withValues(alpha: 0.03),
                      blurRadius: 10,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Column(
                  children: [
                    // Corridors
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        _buildWalletHeader(
                          widget.quote.sourceWallet,
                          'Source Debit',
                          widget.quote.sourceWallet == 'ZAAD' ? AppTheme.zaadGreen : AppTheme.edahabRed,
                        ),
                        const Icon(Icons.arrow_forward_rounded, color: AppTheme.secondary),
                        _buildWalletHeader(
                          widget.quote.destinationWallet,
                          'Destination Credit',
                          widget.quote.destinationWallet == 'ZAAD' ? AppTheme.zaadGreen : AppTheme.edahabRed,
                        ),
                      ],
                    ),
                    const Divider(height: 32, color: AppTheme.border),

                    _buildDetailRow(
                      'Amount to Exchange',
                      CurrencyFormatter.formatCents(widget.quote.sourceAmount),
                      isBold: true,
                    ),
                    const SizedBox(height: 12),
                    _buildDetailRow(
                      'Locked Exchange Rate',
                      widget.quote.rateFormatted,
                    ),
                    const SizedBox(height: 12),
                    _buildDetailRow(
                      'Exchange Fee (1.5% + \$0.50)',
                      CurrencyFormatter.formatCents(widget.quote.feeAmount),
                      valueColor: AppTheme.error,
                    ),
                    const Divider(height: 32, color: AppTheme.border),

                    // Destination net
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'Recipient Receives',
                          style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: AppTheme.primaryText),
                        ),
                        Text(
                          CurrencyFormatter.formatCents(widget.quote.destinationAmount),
                          style: const TextStyle(
                            fontSize: 22,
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
                text: isExpired ? 'Quote Expired (Re-calculate)' : AppTranslations.get('confirm_exchange', lang),
                onPressed: isExpired ? () => context.pop() : _confirmAndProcess,
                icon: Icons.check_circle_outline_rounded,
              ),
              const SizedBox(height: 12),
              CustomButton(
                text: 'Cancel',
                isOutlined: true,
                onPressed: () => context.pop(),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildWalletHeader(String wallet, String subtitle, Color color) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          subtitle,
          style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: AppTheme.secondaryText),
        ),
        const SizedBox(height: 2),
        Text(
          wallet,
          style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900, color: color),
        ),
      ],
    );
  }

  Widget _buildDetailRow(String label, String value, {bool isBold = false, Color? valueColor}) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          label,
          style: const TextStyle(fontSize: 13, color: AppTheme.secondaryText, fontWeight: FontWeight.w500),
        ),
        Text(
          value,
          style: TextStyle(
            fontSize: 13,
            fontWeight: isBold ? FontWeight.w800 : FontWeight.w600,
            color: valueColor ?? AppTheme.primaryText,
          ),
        ),
      ],
    );
  }
}
