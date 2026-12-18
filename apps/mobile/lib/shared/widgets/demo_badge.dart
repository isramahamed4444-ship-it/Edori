import 'package:flutter/material.dart';

class DemoBadge extends StatelessWidget {
  final bool fullWidth;

  const DemoBadge({super.key, this.fullWidth = true});

  @override
  Widget build(BuildContext context) {
    final badge = Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      decoration: BoxDecoration(
        color: const Color(0xFFFEF3C7),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: const Color(0xFFF59E0B).withValues(alpha: 0.4)),
      ),
      child: const Row(
        mainAxisSize: MainAxisSize.min,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.warning_amber_rounded, size: 14, color: Color(0xFF92400E)),
          SizedBox(width: 6),
          Flexible(
            child: Text(
              'DEMO SIMULATION — No real money is transferred',
              style: TextStyle(
                color: Color(0xFF92400E),
                fontSize: 10,
                fontWeight: FontWeight.w700,
                letterSpacing: 0.3,
              ),
              textAlign: TextAlign.center,
            ),
          ),
        ],
      ),
    );

    if (fullWidth) {
      return SizedBox(width: double.infinity, child: badge);
    }
    return badge;
  }
}
