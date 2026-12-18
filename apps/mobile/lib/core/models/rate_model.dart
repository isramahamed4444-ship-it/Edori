class RateModel {
  final String id;
  final String sourceWallet;
  final String destWallet;
  final int rate; // Rate * 10000
  final int feePercent; // Basis points (150 = 1.5%)
  final int flatFee; // Minor units (cents)
  final int minAmount; // Minor units (cents)
  final int maxAmount; // Minor units (cents)
  final bool isActive;

  RateModel({
    required this.id,
    required this.sourceWallet,
    required this.destWallet,
    required this.rate,
    required this.feePercent,
    required this.flatFee,
    required this.minAmount,
    required this.maxAmount,
    required this.isActive,
  });

  factory RateModel.fromJson(Map<String, dynamic> json) {
    return RateModel(
      id: json['id'] as String,
      sourceWallet: json['sourceWallet'] as String,
      destWallet: json['destWallet'] as String,
      rate: json['rate'] as int,
      feePercent: json['feePercent'] as int,
      flatFee: json['flatFee'] as int,
      minAmount: json['minAmount'] as int,
      maxAmount: json['maxAmount'] as int,
      isActive: json['isActive'] as bool? ?? true,
    );
  }
}
