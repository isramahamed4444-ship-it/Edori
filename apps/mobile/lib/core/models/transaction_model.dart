class TransactionModel {
  final String id;
  final String idempotencyKey;
  final String sourceWallet;
  final String destinationWallet;
  final String sourcePhone;
  final String destinationPhone;
  final int sourceAmount; // minor units (cents)
  final int destinationAmount; // minor units (cents)
  final int feeAmount; // minor units (cents)
  final int exchangeRate;
  final String status;
  final String? failureReason;
  final String? providerRef;
  final bool isDemo;
  final DateTime? completedAt;
  final DateTime createdAt;

  TransactionModel({
    required this.id,
    required this.idempotencyKey,
    required this.sourceWallet,
    required this.destinationWallet,
    required this.sourcePhone,
    required this.destinationPhone,
    required this.sourceAmount,
    required this.destinationAmount,
    required this.feeAmount,
    required this.exchangeRate,
    required this.status,
    this.failureReason,
    this.providerRef,
    required this.isDemo,
    this.completedAt,
    required this.createdAt,
  });

  factory TransactionModel.fromJson(Map<String, dynamic> json) {
    return TransactionModel(
      id: json['id'] as String? ?? '',
      idempotencyKey: json['idempotencyKey'] as String? ?? '',
      sourceWallet: json['sourceWallet'] as String? ?? 'ZAAD',
      destinationWallet: json['destinationWallet'] as String? ?? 'EDAHAB',
      sourcePhone: json['sourcePhone'] as String? ?? '',
      destinationPhone: json['destinationPhone'] as String? ?? '',
      sourceAmount: json['sourceAmount'] as int? ?? 0,
      destinationAmount: json['destinationAmount'] as int? ?? 0,
      feeAmount: json['feeAmount'] as int? ?? 0,
      exchangeRate: json['exchangeRate'] as int? ?? 10000,
      status: json['status'] as String? ?? 'PENDING',
      failureReason: json['failureReason'] as String?,
      providerRef: json['providerRef'] as String?,
      isDemo: json['isDemo'] as bool? ?? true,
      completedAt: json['completedAt'] != null ? DateTime.tryParse(json['completedAt'].toString()) : null,
      createdAt: json['createdAt'] != null ? (DateTime.tryParse(json['createdAt'].toString()) ?? DateTime.now()) : DateTime.now(),
    );
  }
}
