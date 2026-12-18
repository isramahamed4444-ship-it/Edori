import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_theme.dart';
import '../../core/l10n/app_translations.dart';
import '../../core/network/api_client.dart';
import '../../core/network/api_endpoints.dart';
import '../../core/models/transaction_model.dart';
import '../../core/models/rate_model.dart';
import '../../core/utils/currency_formatter.dart';
import '../../shared/providers/auth_provider.dart';
import '../../shared/widgets/demo_badge.dart';

class HomeScreen extends ConsumerStatefulWidget {
  const HomeScreen({super.key});

  @override
  ConsumerState<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends ConsumerState<HomeScreen> with SingleTickerProviderStateMixin {
  List<TransactionModel> _recentTransactions = [];
  bool _isLoadingTx = false;
  List<RateModel> _rates = [];
  bool _isLoadingRates = false;
  late AnimationController _pulseController;

  @override
  void initState() {
    super.initState();
    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1500),
    )..repeat(reverse: true);
    _loadRecentTransactions();
    _loadRates();
  }

  @override
  void dispose() {
    _pulseController.dispose();
    super.dispose();
  }

  Future<void> _loadRates() async {
    setState(() => _isLoadingRates = true);
    try {
      final res = await ApiClient().dio.get(ApiEndpoints.rates);
      final rawList = res.data is List
          ? res.data as List
          : ((res.data['rates'] ?? res.data['items'] ?? []) as List);
      final list = rawList
          .map((item) => RateModel.fromJson(item as Map<String, dynamic>))
          .toList();
      if (mounted) {
        setState(() {
          _rates = list;
          _isLoadingRates = false;
        });
      }
    } catch (_) {
      if (mounted) {
        setState(() => _isLoadingRates = false);
      }
    }
  }

  Future<void> _loadRecentTransactions() async {
    setState(() => _isLoadingTx = true);
    try {
      final res = await ApiClient().dio.get(
        ApiEndpoints.transactions,
        queryParameters: {'page': 1, 'limit': 3},
      );
      final rawList = res.data is List
          ? res.data as List
          : ((res.data['transactions'] ?? res.data['items'] ?? []) as List);
      final list = rawList
          .map((item) => TransactionModel.fromJson(item as Map<String, dynamic>))
          .take(3)
          .toList();
      if (mounted) {
        setState(() {
          _recentTransactions = list;
          _isLoadingTx = false;
        });
      }
    } catch (_) {
      if (mounted) {
        setState(() => _isLoadingTx = false);
      }
    }
  }

  Future<void> _refreshAll() async {
    await Future.wait([_loadRates(), _loadRecentTransactions()]);
  }

  @override
  Widget build(BuildContext context) {
    final lang = ref.watch(languageProvider);
    final authState = ref.watch(authProvider);

    return Scaffold(
      backgroundColor: AppTheme.background,
      body: SafeArea(
        child: RefreshIndicator(
          onRefresh: _refreshAll,
          color: AppTheme.primary,
          child: SingleChildScrollView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.symmetric(horizontal: 20.0, vertical: 16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const DemoBadge(),
                const SizedBox(height: 18),

                // Header Bar
                _buildHeader(authState, lang),
                const SizedBox(height: 24),

                // HERO CARD: Priority Action — Exchange Money
                _buildHeroCard(lang),
                const SizedBox(height: 24),

                // Live Market Pricing Cards
                _buildRatesSection(lang),
                const SizedBox(height: 20),

                // Recent Transactions Section
                _buildRecentTransactions(lang),
                const SizedBox(height: 20),

                // Quick Actions
                _buildQuickActions(lang),
                const SizedBox(height: 16),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildHeader(AuthState authState, String lang) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'EDORI',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.w900,
                color: AppTheme.primary,
                letterSpacing: 1.0,
              ),
            ),
            const SizedBox(height: 2),
            Text(
              authState.phone ?? '+252634100001',
              style: const TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: AppTheme.secondaryText,
              ),
            ),
          ],
        ),
        Row(
          children: [
            IconButton(
              onPressed: () {
                HapticFeedback.lightImpact();
                final newLang = lang == 'so' ? 'en' : 'so';
                ref.read(languageProvider.notifier).state = newLang;
              },
              icon: const Icon(Icons.language, color: AppTheme.primary),
              tooltip: 'Switch Language',
            ),
            IconButton(
              onPressed: () => context.push('/support'),
              icon: const Icon(Icons.support_agent_rounded, color: AppTheme.primary),
              tooltip: AppTranslations.get('support', lang),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildHeroCard(String lang) {
    return GestureDetector(
      onTap: () {
        HapticFeedback.mediumImpact();
        context.go('/exchange');
      },
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.all(24),
        decoration: BoxDecoration(
          gradient: const LinearGradient(
            colors: [AppTheme.primary, AppTheme.secondary],
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
          ),
          borderRadius: BorderRadius.circular(24),
          boxShadow: [
            BoxShadow(
              color: AppTheme.primary.withValues(alpha: 0.28),
              blurRadius: 20,
              offset: const Offset(0, 8),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.18),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: const Text(
                    'DIRECT CORRIDOR',
                    style: TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.w800),
                  ),
                ),
                AnimatedBuilder(
                  animation: _pulseController,
                  builder: (context, child) {
                    return Opacity(
                      opacity: 0.5 + (_pulseController.value * 0.5),
                      child: child,
                    );
                  },
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(
                      color: const Color(0xFF22C55E).withValues(alpha: 0.2),
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: const Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(Icons.circle, size: 6, color: Color(0xFF22C55E)),
                        SizedBox(width: 4),
                        Text(
                          'LIVE',
                          style: TextStyle(color: Color(0xFF22C55E), fontSize: 9, fontWeight: FontWeight.w800),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            Text(
              AppTranslations.get('exchange', lang),
              style: const TextStyle(
                color: Colors.white,
                fontSize: 24,
                fontWeight: FontWeight.w900,
              ),
            ),
            const SizedBox(height: 6),
            const Text(
              'Telesom Zaad ⇄ Dahabshiil eDahab',
              style: TextStyle(
                color: AppTheme.accent,
                fontSize: 13,
                fontWeight: FontWeight.w600,
              ),
            ),
            const SizedBox(height: 24),
            SizedBox(
              width: double.infinity,
              height: 48,
              child: ElevatedButton(
                onPressed: () {
                  HapticFeedback.mediumImpact();
                  context.go('/exchange');
                },
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.white,
                  foregroundColor: AppTheme.primary,
                  elevation: 0,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Icon(Icons.swap_horiz_rounded, size: 20, color: AppTheme.primary),
                    const SizedBox(width: 8),
                    Text(
                      AppTranslations.get('exchange', lang),
                      style: const TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w800,
                        color: AppTheme.primary,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildRateCard({
    required String sourceWallet,
    required String destWallet,
    required Color sourceColor,
    required Color destColor,
    String? rateDisplay,
    String? feeDisplay,
    bool isLoading = false,
  }) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: AppTheme.border),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Text(sourceWallet, style: TextStyle(fontWeight: FontWeight.w800, color: sourceColor, fontSize: 13)),
                const Icon(Icons.arrow_forward_rounded, size: 14, color: AppTheme.secondaryText),
                Text(destWallet, style: TextStyle(fontWeight: FontWeight.w800, color: destColor, fontSize: 13)),
              ],
            ),
            const SizedBox(height: 8),
            if (isLoading)
              const SizedBox(
                height: 22,
                width: 22,
                child: CircularProgressIndicator(strokeWidth: 2, color: AppTheme.primary),
              )
            else
              Text(
                rateDisplay ?? '—',
                style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: AppTheme.primaryText),
              ),
            const SizedBox(height: 4),
            Text(
              feeDisplay ?? '—',
              style: const TextStyle(fontSize: 11, color: AppTheme.secondaryText, fontWeight: FontWeight.w500),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildRatesSection(String lang) {
    // Find matching rates from the API response
    RateModel? zaadToEdahab;
    RateModel? edahabToZaad;
    for (final rate in _rates) {
      if (rate.sourceWallet == 'ZAAD' && rate.destWallet == 'EDAHAB') {
        zaadToEdahab = rate;
      } else if (rate.sourceWallet == 'EDAHAB' && rate.destWallet == 'ZAAD') {
        edahabToZaad = rate;
      }
    }

    String formatFee(RateModel? r) {
      if (r == null) return '—';
      final pct = (r.feePercent / 100).toStringAsFixed(1);
      final flat = CurrencyFormatter.formatCents(r.flatFee);
      return 'Fee: $pct% + $flat';
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              lang == 'so' ? 'Qiimaha Sarifka' : 'Corridor Rates',
              style: const TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w700,
                color: AppTheme.primaryText,
              ),
            ),
            if (!_isLoadingRates)
              GestureDetector(
                onTap: _loadRates,
                child: const Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(Icons.refresh_rounded, size: 14, color: AppTheme.mutedText),
                    SizedBox(width: 4),
                    Text(
                      'Refresh',
                      style: TextStyle(fontSize: 11, color: AppTheme.mutedText, fontWeight: FontWeight.w600),
                    ),
                  ],
                ),
              ),
          ],
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            _buildRateCard(
              sourceWallet: 'Zaad',
              destWallet: 'eDahab',
              sourceColor: AppTheme.zaadGreen,
              destColor: AppTheme.edahabRed,
              rateDisplay: zaadToEdahab != null
                  ? CurrencyFormatter.formatRate(zaadToEdahab.rate)
                  : '1.0000',
              feeDisplay: formatFee(zaadToEdahab),
              isLoading: _isLoadingRates,
            ),
            const SizedBox(width: 12),
            _buildRateCard(
              sourceWallet: 'eDahab',
              destWallet: 'Zaad',
              sourceColor: AppTheme.edahabRed,
              destColor: AppTheme.zaadGreen,
              rateDisplay: edahabToZaad != null
                  ? CurrencyFormatter.formatRate(edahabToZaad.rate)
                  : '1.0000',
              feeDisplay: formatFee(edahabToZaad),
              isLoading: _isLoadingRates,
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildRecentTransactions(String lang) {
    return Column(
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              AppTranslations.get('recent_swaps', lang),
              style: const TextStyle(
                fontSize: 15,
                fontWeight: FontWeight.w800,
                color: AppTheme.primaryText,
              ),
            ),
            TextButton(
              onPressed: () => context.go('/history'),
              child: Text(
                lang == 'so' ? 'Dhammaan' : 'See all',
                style: const TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w700,
                  color: AppTheme.primary,
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 8),
        if (_isLoadingTx)
          const Center(
            child: Padding(
              padding: EdgeInsets.all(16.0),
              child: SizedBox(
                width: 24,
                height: 24,
                child: CircularProgressIndicator(strokeWidth: 2, color: AppTheme.primary),
              ),
            ),
          )
        else if (_recentTransactions.isEmpty)
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppTheme.border),
            ),
            child: Column(
              children: [
                const Icon(Icons.receipt_long_outlined, size: 36, color: AppTheme.mutedText),
                const SizedBox(height: 8),
                Text(
                  lang == 'so' ? 'Weli wax sarif ah ma jiraan' : 'No recent exchanges',
                  style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppTheme.primaryText),
                ),
                const SizedBox(height: 4),
                Text(
                  lang == 'so' ? 'Sarifkaagu halkan ayuu ku soo muuqan doonaa' : 'Your completed swaps will appear here',
                  style: const TextStyle(fontSize: 11, color: AppTheme.secondaryText),
                ),
              ],
            ),
          )
        else
          Column(
            children: _recentTransactions.map((tx) {
              final isZaad = tx.sourceWallet == 'ZAAD';
              return Container(
                margin: const EdgeInsets.only(bottom: 10),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: AppTheme.border),
                ),
                child: Material(
                  color: Colors.transparent,
                  child: InkWell(
                    onTap: () => context.push('/transaction/${tx.id}'),
                    borderRadius: BorderRadius.circular(16),
                    child: Padding(
                      padding: const EdgeInsets.all(14),
                      child: Row(
                        children: [
                          Container(
                            width: 40,
                            height: 40,
                            decoration: BoxDecoration(
                              color: (isZaad ? AppTheme.zaadGreen : AppTheme.edahabRed).withValues(alpha: 0.12),
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: Center(
                              child: Icon(
                                Icons.swap_horiz_rounded,
                                color: isZaad ? AppTheme.zaadGreen : AppTheme.edahabRed,
                                size: 20,
                              ),
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  '${tx.sourceWallet} → ${tx.destinationWallet}',
                                  style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: AppTheme.primaryText),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  tx.status,
                                  style: TextStyle(
                                    fontSize: 11,
                                    fontWeight: FontWeight.w700,
                                    color: tx.status == 'COMPLETED' ? AppTheme.success : AppTheme.warning,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Column(
                            crossAxisAlignment: CrossAxisAlignment.end,
                            children: [
                              Text(
                                CurrencyFormatter.formatCents(tx.sourceAmount),
                                style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w900, color: AppTheme.primaryText),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                tx.createdAt.toLocal().toString().split(' ')[0],
                                style: const TextStyle(fontSize: 10, color: AppTheme.mutedText),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              );
            }).toList(),
          ),
      ],
    );
  }

  Widget _buildQuickActions(String lang) {
    return Row(
      children: [
        Expanded(
          child: OutlinedButton.icon(
            onPressed: () => context.go('/history'),
            icon: const Icon(Icons.history_rounded, size: 18, color: AppTheme.primary),
            label: Text(
              AppTranslations.get('transactions', lang),
              style: const TextStyle(fontWeight: FontWeight.w700, color: AppTheme.primary, fontSize: 13),
            ),
            style: OutlinedButton.styleFrom(
              padding: const EdgeInsets.symmetric(vertical: 14),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
              side: const BorderSide(color: AppTheme.border),
              backgroundColor: Colors.white,
            ),
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: OutlinedButton.icon(
            onPressed: () => context.push('/support'),
            icon: const Icon(Icons.support_agent_rounded, size: 18, color: AppTheme.primary),
            label: Text(
              AppTranslations.get('support', lang),
              style: const TextStyle(fontWeight: FontWeight.w700, color: AppTheme.primary, fontSize: 13),
            ),
            style: OutlinedButton.styleFrom(
              padding: const EdgeInsets.symmetric(vertical: 14),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
              side: const BorderSide(color: AppTheme.border),
              backgroundColor: Colors.white,
            ),
          ),
        ),
      ],
    );
  }
}
