import 'package:flutter_test/flutter_test.dart';
import 'package:edori/core/models/quote_model.dart';
import 'package:edori/core/models/transaction_model.dart';
import 'package:edori/core/models/rate_model.dart';

void main() {
  group('Data Models Tests', () {
    test('QuoteModel.fromJson deserializes backend JSON payload correctly', () {
      final json = {
        'quoteId': 'quote-12345',
        'sourceWallet': 'ZAAD',
        'destinationWallet': 'EDAHAB',
        'sourcePhone': '+252634100001',
        'destinationPhone': '+252659887766',
        'sourceAmount': 5000,
        'feeAmount': 125,
        'destinationAmount': 4875,
        'exchangeRate': 10000,
        'displayExchangeRate': '1.0000',
        'quoteExpiresAt': DateTime.now().add(const Duration(seconds: 120)).toIso8601String(),
        'isDemo': true,
      };

      final quote = QuoteModel.fromJson(json);
      expect(quote.quoteId, 'quote-12345');
      expect(quote.sourceWallet, 'ZAAD');
      expect(quote.destinationWallet, 'EDAHAB');
      expect(quote.sourceAmount, 5000);
      expect(quote.feeAmount, 125);
      expect(quote.destinationAmount, 4875);
      expect(quote.rateFormatted, '1.0000');
      expect(quote.isDemo, isTrue);
      expect(quote.sourcePhone, '+252634100001');
      expect(quote.destinationPhone, '+252659887766');
    });

    test('TransactionModel.fromJson deserializes transaction payload correctly', () {
      final json = {
        'id': 'tx-abc-123',
        'sourceWallet': 'ZAAD',
        'destinationWallet': 'EDAHAB',
        'sourcePhone': '+252634100001',
        'destinationPhone': '+252659887766',
        'sourceAmount': 5000,
        'destinationAmount': 4875,
        'feeAmount': 125,
        'exchangeRate': 10000,
        'status': 'COMPLETED',
        'providerRef': 'DEMO-REF-99',
        'isDemo': true,
        'completedAt': DateTime.now().toIso8601String(),
        'createdAt': DateTime.now().toIso8601String(),
      };

      final tx = TransactionModel.fromJson(json);
      expect(tx.id, 'tx-abc-123');
      expect(tx.status, 'COMPLETED');
      expect(tx.sourceWallet, 'ZAAD');
      expect(tx.destinationWallet, 'EDAHAB');
      expect(tx.sourceAmount, 5000);
      expect(tx.destinationAmount, 4875);
      expect(tx.feeAmount, 125);
      expect(tx.providerRef, 'DEMO-REF-99');
      expect(tx.isDemo, isTrue);
    });

    test('RateModel.fromJson parses corridor rate parameters correctly', () {
      final json = {
        'id': 'rate-zaad-edahab',
        'sourceWallet': 'ZAAD',
        'destWallet': 'EDAHAB',
        'rate': 10000,
        'feePercent': 150,
        'flatFee': 50,
        'minAmount': 100,
        'maxAmount': 500000,
        'isActive': true,
      };

      final rate = RateModel.fromJson(json);
      expect(rate.id, 'rate-zaad-edahab');
      expect(rate.sourceWallet, 'ZAAD');
      expect(rate.destWallet, 'EDAHAB');
      expect(rate.rate, 10000);
      expect(rate.feePercent, 150);
      expect(rate.flatFee, 50);
      expect(rate.minAmount, 100);
      expect(rate.maxAmount, 500000);
      expect(rate.isActive, isTrue);
    });
  });
}
