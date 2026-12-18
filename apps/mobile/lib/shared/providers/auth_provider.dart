import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/network/api_client.dart';
import '../../core/network/api_endpoints.dart';
import '../../core/storage/token_storage.dart';

class AuthState {
  final bool isAuthenticated;
  final bool isLoading;
  final String? phone;
  final String? name;
  final String? error;
  final String? demoOtp;

  AuthState({
    required this.isAuthenticated,
    this.isLoading = false,
    this.phone,
    this.name,
    this.error,
    this.demoOtp,
  });

  AuthState copyWith({
    bool? isAuthenticated,
    bool? isLoading,
    String? phone,
    String? name,
    String? error,
    String? demoOtp,
  }) {
    return AuthState(
      isAuthenticated: isAuthenticated ?? this.isAuthenticated,
      isLoading: isLoading ?? this.isLoading,
      phone: phone ?? this.phone,
      name: name ?? this.name,
      error: error,
      demoOtp: demoOtp ?? this.demoOtp,
    );
  }
}

class AuthNotifier extends StateNotifier<AuthState> {
  final TokenStorage _storage = TokenStorage();
  final ApiClient _api = ApiClient();

  AuthNotifier() : super(AuthState(isAuthenticated: false)) {
    _checkInitialAuth();
  }

  Future<void> _checkInitialAuth() async {
    final token = await _storage.getAccessToken();
    final phone = await _storage.getPhone();
    if (token != null && phone != null) {
      state = state.copyWith(isAuthenticated: true, phone: phone);
    }
  }

  Future<bool> register({required String phone, required String name, required String preferredLang}) async {
    state = state.copyWith(isLoading: true, error: null);
    try {
      final res = await _api.dio.post(
        ApiEndpoints.register,
        data: {'phone': phone, 'name': name, 'preferredLang': preferredLang},
      );
      state = state.copyWith(
        isLoading: false,
        phone: phone,
        name: name,
        demoOtp: res.data['demoOtp'] as String?,
      );
      return true;
    } catch (e) {
      state = state.copyWith(isLoading: false, error: 'Registration failed. Check phone format.');
      return false;
    }
  }

  Future<bool> requestLoginOtp(String phone) async {
    state = state.copyWith(isLoading: true, error: null);
    try {
      final res = await _api.dio.post(
        ApiEndpoints.login,
        data: {'phone': phone},
      );
      state = state.copyWith(
        isLoading: false,
        phone: phone,
        demoOtp: res.data['demoOtp'] as String?,
      );
      return true;
    } catch (e) {
      state = state.copyWith(isLoading: false, error: 'User not registered. Please register first.');
      return false;
    }
  }

  Future<bool> verifyOtp(String code) async {
    if (state.phone == null) return false;
    state = state.copyWith(isLoading: true, error: null);
    try {
      final res = await _api.dio.post(
        ApiEndpoints.verifyOtp,
        data: {'phone': state.phone, 'code': code},
      );
      final accessToken = res.data['accessToken'] as String;
      final refreshToken = res.data['refreshToken'] as String;
      await _storage.saveTokens(accessToken: accessToken, refreshToken: refreshToken);
      await _storage.savePhone(state.phone!);
      state = state.copyWith(isLoading: false, isAuthenticated: true);
      return true;
    } catch (e) {
      state = state.copyWith(isLoading: false, error: 'Invalid or expired OTP code.');
      return false;
    }
  }

  Future<void> logout() async {
    await _storage.clearAll();
    state = AuthState(isAuthenticated: false);
  }
}

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier();
});

// Language Provider
final languageProvider = StateProvider<String>((ref) => 'so');
