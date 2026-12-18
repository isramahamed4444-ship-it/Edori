import 'package:flutter_test/flutter_test.dart';
import 'package:edori/core/utils/currency_formatter.dart';

void main() {
  group('CurrencyFormatter Tests', () {
    test('formatCents correctly converts integer cents to formatted USD string', () {
      expect(CurrencyFormatter.formatCents(1050), '\$10.50');
      expect(CurrencyFormatter.formatCents(5000), '\$50.00');
      expect(CurrencyFormatter.formatCents(50), '\$0.50');
      expect(CurrencyFormatter.formatCents(0), '\$0.00');
    });

    test('dollarsToCents converts double dollars to minor cents without precision loss', () {
      expect(CurrencyFormatter.dollarsToCents(50.00), 5000);
      expect(CurrencyFormatter.dollarsToCents(10.50), 1050);
      expect(CurrencyFormatter.dollarsToCents(0.99), 99);
      expect(CurrencyFormatter.dollarsToCents(1234.56), 123456);
    });

    test('formatRate properly formats 10000-based fixed point rate', () {
      expect(CurrencyFormatter.formatRate(10000), '1.0000');
      expect(CurrencyFormatter.formatRate(9850), '0.9850');
      expect(CurrencyFormatter.formatRate(10150), '1.0150');
    });
  });
}
