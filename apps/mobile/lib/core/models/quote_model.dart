class QuoteModel {
  final String quoteId;
  final String sourceWallet;
  final String destinationWallet;
  final String? sourcePhone;
  final String? destinationPhone;
  final int sourceAmount; // Minor units
  final int feeAmount; // Minor units
  final int netSourceAmount; // Minor units
  final int destinationAmount; // Minor units
  final int exchangeRate;
  final String rateFormatted;
  final DateTime expiresAt;
  final int expiresInSeconds;
  final bool isDemo;

  QuoteModel({
    required this.quoteId,
    required this.sourceWallet,
    required this.destinationWallet,
    this.sourcePhone,
    this.destinationPhone,
    required this.sourceAmount,
    required this.feeAmount,
    required this.netSourceAmount,
    required this.destinationAmount,
    required this.exchangeRate,
    required this.rateFormatted,
    required this.expiresAt,
    required this.expiresInSeconds,
    required this.isDemo,
  });

  factory QuoteModel.fromJson(Map<String, dynamic> json) {
    final expiresAtStr = json['quoteExpiresAt'] ?? json['expiresAt'];
    final parsedExpiresAt = expiresAtStr != null
        ? DateTime.tryParse(expiresAtStr.toString()) ?? DateTime.now().add(const Duration(seconds: 120))
        : DateTime.now().add(const Duration(seconds: 120));

    final sourceAmount = json['sourceAmount'] as int? ?? 0;
    final feeAmount = json['feeAmount'] as int? ?? 0;
    final netSourceAmount = json['netSourceAmount'] as int? ?? (sourceAmount - feeAmount);
    final destinationAmount = json['destinationAmount'] as int? ?? 0;
    final exchangeRate = json['exchangeRate'] as int? ?? 10000;

    final rateFormatted = json['rateFormatted'] as String? ??
        json['displayExchangeRate'] as String? ??
        (exchangeRate / 10000.0).toStringAsFixed(4);

    final secondsDiff = parsedExpiresAt.difference(DateTime.now()).inSeconds;
    final expiresInSeconds = json['expiresInSeconds'] as int? ??
        (secondsDiff > 0 ? secondsDiff : 120);

    return QuoteModel(
      quoteId: (json['quoteId'] ?? json['id'] ?? '') as String,
      sourceWallet: (json['sourceWallet'] ?? 'ZAAD') as String,
      destinationWallet: (json['destinationWallet'] ?? 'EDAHAB') as String,
      sourcePhone: json['sourcePhone'] as String?,
      destinationPhone: json['destinationPhone'] as String?,
      sourceAmount: sourceAmount,
      feeAmount: feeAmount,
      netSourceAmount: netSourceAmount,
      destinationAmount: destinationAmount,
      exchangeRate: exchangeRate,
      rateFormatted: rateFormatted,
      expiresAt: parsedExpiresAt,
      expiresInSeconds: expiresInSeconds,
      isDemo: json['isDemo'] as bool? ?? true,
    );
  }
}
