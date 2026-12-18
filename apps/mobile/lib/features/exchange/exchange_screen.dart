import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_theme.dart';
import '../../core/l10n/app_translations.dart';
import '../../core/network/api_client.dart';
import '../../core/network/api_endpoints.dart';
import '../../core/models/quote_model.dart';
import '../../core/utils/currency_formatter.dart';
import '../../core/utils/phone_validator.dart';
import '../../shared/providers/auth_provider.dart';
import '../../shared/widgets/custom_button.dart';
import '../../shared/widgets/custom_text_field.dart';
import 'package:dio/dio.dart';
import '../../shared/widgets/demo_badge.dart';
import '../../shared/widgets/wallet_selector.dart';

class ExchangeScreen extends ConsumerStatefulWidget {
  const ExchangeScreen({super.key});

  @override
  ConsumerState<ExchangeScreen> createState() => _ExchangeScreenState();
}

class _ExchangeScreenState extends ConsumerState<ExchangeScreen> {
  String _sourceWallet = 'ZAAD';
  String _destWallet = 'EDAHAB';
  final _amountController = TextEditingController(text: '50.00');
  final _sourcePhoneController = TextEditingController(text: '+252634100001');
  final _destPhoneController = TextEditingController(text: '+252659887766');
  bool _isLoading = false;
  String? _errorMessage;

  @override
  void dispose() {
    _amountController.dispose();
    _sourcePhoneController.dispose();
    _destPhoneController.dispose();
    super.dispose();
  }

  void _swapDirection() {
    setState(() {
      final temp = _sourceWallet;
      _sourceWallet = _destWallet;
      _destWallet = temp;

      final tempPhone = _sourcePhoneController.text;
      _sourcePhoneController.text = _destPhoneController.text;
      _destPhoneController.text = tempPhone;
    });
  }

  Future<void> _handleGetQuote() async {
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    final amountText = _amountController.text.trim();
    final parsedDollars = double.tryParse(amountText);
    if (parsedDollars == null || parsedDollars <= 0) {
      setState(() {
        _isLoading = false;
        _errorMessage = 'Please enter a valid transfer amount in USD.';
      });
      return;
    }

    final sourcePhone = PhoneValidator.normalize(_sourcePhoneController.text);
    final destPhone = PhoneValidator.normalize(_destPhoneController.text);

    if (!PhoneValidator.isValidSomalilandPhone(sourcePhone)) {
      setState(() {
        _isLoading = false;
        _errorMessage = 'Source phone must be a valid Somaliland MSISDN (+252...)';
      });
      return;
    }

    if (!PhoneValidator.isValidSomalilandPhone(destPhone)) {
      setState(() {
        _isLoading = false;
        _errorMessage = 'Recipient phone must be a valid Somaliland MSISDN (+252...)';
      });
      return;
    }

    try {
      final res = await ApiClient().dio.post(
        ApiEndpoints.createQuote,
        data: {
          'sourceWallet': _sourceWallet,
          'destinationWallet': _destWallet,
          'amount': CurrencyFormatter.dollarsToCents(parsedDollars),
          'sourcePhone': sourcePhone,
          'destinationPhone': destPhone,
        },
      );

      final quote = QuoteModel.fromJson(res.data);
      if (mounted) {
        context.push('/quote', extra: quote);
      }
    } on DioException catch (e) {
      setState(() {
        _errorMessage = e.response?.data?['message']?.toString() ?? 'Failed to generate exchange quote. Please try again.';
      });
    } catch (_) {
      setState(() {
        _errorMessage = 'An unexpected error occurred. Please try again.';
      });
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final lang = ref.watch(languageProvider);

    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        title: Text(AppTranslations.get('exchange', lang)),
        automaticallyImplyLeading: false,
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 20.0, vertical: 12.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const DemoBadge(),
              const SizedBox(height: 20),

              // Source Wallet
              WalletSelector(
                label: AppTranslations.get('send_wallet', lang),
                selectedWallet: _sourceWallet,
                onTap: _swapDirection,
              ),

              // Swap Direction Button
              Center(
                child: Padding(
                  padding: const EdgeInsets.symmetric(vertical: 8.0),
                  child: IconButton.filled(
                    onPressed: _swapDirection,
                    icon: const Icon(Icons.swap_vert_rounded, size: 22),
                    style: IconButton.styleFrom(
                      backgroundColor: AppTheme.primary,
                      foregroundColor: Colors.white,
                    ),
                    tooltip: AppTranslations.get('swap_direction', lang),
                  ),
                ),
              ),

              // Destination Wallet
              WalletSelector(
                label: AppTranslations.get('receive_wallet', lang),
                selectedWallet: _destWallet,
                onTap: _swapDirection,
              ),

              const SizedBox(height: 24),

              // Transfer Amount
              CustomTextField(
                label: AppTranslations.get('amount', lang),
                hint: '50.00',
                controller: _amountController,
                keyboardType: const TextInputType.numberWithOptions(decimal: true),
                prefix: const Padding(
                  padding: EdgeInsets.symmetric(horizontal: 14.0, vertical: 14.0),
                  child: Text(
                    '\$',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.w800,
                      color: AppTheme.primary,
                    ),
                  ),
                ),
              ),

              const SizedBox(height: 16),

              // Source Phone
              CustomTextField(
                label: AppTranslations.get('source_phone', lang),
                hint: '+252634XXXXXX',
                controller: _sourcePhoneController,
                keyboardType: TextInputType.phone,
              ),

              const SizedBox(height: 16),

              // Recipient Phone
              CustomTextField(
                label: AppTranslations.get('dest_phone', lang),
                hint: '+252659XXXXXX',
                controller: _destPhoneController,
                keyboardType: TextInputType.phone,
              ),

              if (_errorMessage != null) ...[
                const SizedBox(height: 16),
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: const Color(0xFFFFF1F2),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: const Color(0xFFFECDD3)),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.error_outline_rounded, color: AppTheme.error, size: 18),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          _errorMessage!,
                          style: const TextStyle(color: AppTheme.error, fontSize: 12, fontWeight: FontWeight.w600),
                        ),
                      ),
                    ],
                  ),
                ),
              ],

              const SizedBox(height: 28),

              CustomButton(
                text: 'Calculate Guaranteed Quote',
                isLoading: _isLoading,
                onPressed: _handleGetQuote,
                icon: Icons.receipt_long_rounded,
              ),
              const SizedBox(height: 20),
            ],
          ),
        ),
      ),
    );
  }
}
