class ApiEndpoints {
  // Configurable base URL (Android emulator: 10.0.2.2:3001, Physical/Desktop: localhost:3001)
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:3001',
  );

  // Auth
  static const String register = '/auth/register';
  static const String verifyOtp = '/auth/verify-otp';
  static const String login = '/auth/login';
  static const String refresh = '/auth/refresh';

  // Users
  static const String me = '/users/me';

  // Quotes
  static const String rates = '/quotes/rates';
  static const String createQuote = '/quotes';
  static String quoteDetail(String id) => '/quotes/$id';

  // Transactions
  static const String transactions = '/transactions';
  static String transactionDetail(String id) => '/transactions/$id';

  // Support
  static const String supportCases = '/support/cases';
}
