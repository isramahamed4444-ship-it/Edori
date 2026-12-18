import 'package:flutter/material.dart';
import '../../core/theme/app_theme.dart';

class WalletSelector extends StatelessWidget {
  final String label;
  final String selectedWallet; // 'ZAAD' or 'EDAHAB'
  final VoidCallback onTap;

  const WalletSelector({
    super.key,
    required this.label,
    required this.selectedWallet,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final isZaad = selectedWallet == 'ZAAD';
    final walletColor = isZaad ? AppTheme.zaadGreen : AppTheme.edahabRed;
    final walletTitle = isZaad ? 'Telesom Zaad' : 'Dahabshiil eDahab';

    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: AppTheme.border),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.02),
              blurRadius: 8,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: Row(
          children: [
            Container(
              width: 42,
              height: 42,
              decoration: BoxDecoration(
                color: walletColor.withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Center(
                child: Text(
                  isZaad ? 'Z' : 'eD',
                  style: TextStyle(
                    color: walletColor,
                    fontSize: 16,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    label,
                    style: const TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      color: AppTheme.secondaryText,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    walletTitle,
                    style: const TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w700,
                      color: AppTheme.primaryText,
                    ),
                  ),
                ],
              ),
            ),
            const Icon(Icons.keyboard_arrow_down_rounded, color: AppTheme.mutedText),
          ],
        ),
      ),
    );
  }
}
