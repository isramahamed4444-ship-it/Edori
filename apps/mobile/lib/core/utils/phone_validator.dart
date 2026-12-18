class PhoneValidator {
  /// Validates Somaliland phone number (+25263XXXXXXX for Telesom Zaad or +25265XXXXXXX for eDahab)
  static bool isValidSomalilandPhone(String phone) {
    final clean = phone.trim().replaceAll(' ', '');
    final regex = RegExp(r'^\+252(63|65)\d{7}$');
    return regex.hasMatch(clean);
  }

  static String normalize(String phone) {
    String clean = phone.trim().replaceAll(RegExp(r'[\s\-]'), '');
    if (clean.startsWith('0')) {
      clean = '+252${clean.substring(1)}';
    } else if (clean.startsWith('252')) {
      clean = '+$clean';
    } else if (!clean.startsWith('+')) {
      clean = '+252$clean';
    }
    return clean;
  }
}
