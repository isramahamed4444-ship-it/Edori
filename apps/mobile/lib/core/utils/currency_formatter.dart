import 'package:intl/intl.dart';

class CurrencyFormatter {
  /// Format cents integer into USD display string: 1050 -> "$10.50"
  static String formatCents(int cents) {
    final format = NumberFormat.currency(locale: 'en_US', symbol: '\$');
    return format.format(cents / 100);
  }

  /// Parse dollar string "10.50" into minor units integer: 1050
  static int dollarsToCents(double dollars) {
    return (dollars * 100).round();
  }

  /// Format rate (e.g. 10000 -> "1.0000")
  static String formatRate(int rateUnits) {
    return (rateUnits / 10000).toStringAsFixed(4);
  }
}
