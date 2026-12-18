import 'package:flutter_test/flutter_test.dart';
import 'package:edori/core/l10n/app_translations.dart';

void main() {
  group('AppTranslations Tests', () {
    test('Provides English translations for all common UI keys', () {
      expect(AppTranslations.get('exchange', 'en'), 'Exchange Money');
      expect(AppTranslations.get('login', 'en'), 'Sign In');
      expect(AppTranslations.get('confirm_exchange', 'en'), 'Confirm Exchange');
      expect(AppTranslations.get('simulated_badge', 'en'), 'SIMULATED DEMO TRANSACTION');
    });

    test('Provides Somali translations for Somaliland fintech users', () {
      expect(AppTranslations.get('exchange', 'so'), 'Isku Beddel Lacagta');
      expect(AppTranslations.get('login', 'so'), 'Gal Akoonka');
      expect(AppTranslations.get('confirm_exchange', 'so'), 'Xaqiiji Sarifka');
      expect(AppTranslations.get('simulated_badge', 'so'), 'SARIF TUSAALE AH (DEMO)');
    });

    test('Falls back gracefully on unknown key', () {
      expect(AppTranslations.get('non_existent_key', 'en'), 'non_existent_key');
      expect(AppTranslations.get('non_existent_key', 'so'), 'non_existent_key');
    });
  });
}
