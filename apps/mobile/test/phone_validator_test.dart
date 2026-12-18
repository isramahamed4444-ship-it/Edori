import 'package:flutter_test/flutter_test.dart';
import 'package:edori/core/utils/phone_validator.dart';

void main() {
  group('PhoneValidator Tests', () {
    test('Validates Telesom Zaad numbers (+25263XXXXXXX)', () {
      expect(PhoneValidator.isValidSomalilandPhone('+252634100001'), isTrue);
      expect(PhoneValidator.isValidSomalilandPhone('+252631234567'), isTrue);
    });

    test('Validates Dahabshiil eDahab numbers (+25265XXXXXXX)', () {
      expect(PhoneValidator.isValidSomalilandPhone('+252659887766'), isTrue);
      expect(PhoneValidator.isValidSomalilandPhone('+252657654321'), isTrue);
    });

    test('Rejects invalid numbers', () {
      expect(PhoneValidator.isValidSomalilandPhone('+252611234567'), isFalse); // Mogadishu 61 prefix
      expect(PhoneValidator.isValidSomalilandPhone('+2526312345'), isFalse); // Too short
      expect(PhoneValidator.isValidSomalilandPhone('+25263123456789'), isFalse); // Too long
      expect(PhoneValidator.isValidSomalilandPhone('634100001'), isFalse); // Missing +252 prefix
      expect(PhoneValidator.isValidSomalilandPhone('abc'), isFalse);
    });

    test('Normalizes various phone formats to E.164 +252...', () {
      expect(PhoneValidator.normalize('0634100001'), '+252634100001');
      expect(PhoneValidator.normalize('252634100001'), '+252634100001');
      expect(PhoneValidator.normalize('+252 63 410 0001'), '+252634100001');
      expect(PhoneValidator.normalize('659887766'), '+252659887766');
    });
  });
}
