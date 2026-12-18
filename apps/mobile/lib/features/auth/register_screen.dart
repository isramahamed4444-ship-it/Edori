import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_theme.dart';
import '../../core/l10n/app_translations.dart';
import '../../core/utils/phone_validator.dart';
import '../../shared/providers/auth_provider.dart';
import '../../shared/widgets/custom_button.dart';
import '../../shared/widgets/custom_text_field.dart';
import '../../shared/widgets/demo_badge.dart';

class RegisterScreen extends ConsumerStatefulWidget {
  const RegisterScreen({super.key});

  @override
  ConsumerState<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends ConsumerState<RegisterScreen> {
  final _phoneController = TextEditingController();
  final _nameController = TextEditingController();
  final _formKey = GlobalKey<FormState>();

  @override
  void dispose() {
    _phoneController.dispose();
    _nameController.dispose();
    super.dispose();
  }

  Future<void> _handleRegister() async {
    if (!_formKey.currentState!.validate()) return;
    final phone = PhoneValidator.normalize(_phoneController.text);
    final lang = ref.read(languageProvider);
    final success = await ref.read(authProvider.notifier).register(
          phone: phone,
          name: _nameController.text.trim(),
          preferredLang: lang,
        );
    if (success && mounted) {
      context.push('/otp');
    }
  }

  @override
  Widget build(BuildContext context) {
    final lang = ref.watch(languageProvider);
    final authState = ref.watch(authProvider);

    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 24.0),
          child: Form(
            key: _formKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const DemoBadge(),
                const SizedBox(height: 24),
                Text(
                  AppTranslations.get('register', lang),
                  style: const TextStyle(
                    fontSize: 26,
                    fontWeight: FontWeight.w900,
                    color: AppTheme.primaryText,
                  ),
                ),
                const SizedBox(height: 6),
                const Text(
                  'Register your mobile wallet to exchange between Zaad & eDahab',
                  style: TextStyle(
                    fontSize: 14,
                    color: AppTheme.secondaryText,
                  ),
                ),
                const SizedBox(height: 32),
                CustomTextField(
                  label: AppTranslations.get('full_name', lang),
                  hint: 'e.g. Sahra Jama',
                  controller: _nameController,
                  validator: (val) => val == null || val.trim().isEmpty ? 'Please enter your name' : null,
                ),
                const SizedBox(height: 16),
                CustomTextField(
                  label: AppTranslations.get('phone_number', lang),
                  hint: '+252634XXXXXX',
                  controller: _phoneController,
                  keyboardType: TextInputType.phone,
                  prefix: const Icon(Icons.phone_iphone_rounded, color: AppTheme.secondary),
                  validator: (val) {
                    if (val == null || val.trim().isEmpty) return 'Please enter your phone number';
                    if (!PhoneValidator.isValidSomalilandPhone(val)) {
                      return 'Format: +25263XXXXXXX (Zaad) or +25265XXXXXXX (eDahab)';
                    }
                    return null;
                  },
                ),
                if (authState.error != null) ...[
                  const SizedBox(height: 12),
                  Text(
                    authState.error!,
                    style: const TextStyle(color: AppTheme.error, fontSize: 12, fontWeight: FontWeight.w600),
                  ),
                ],
                const SizedBox(height: 32),
                CustomButton(
                  text: AppTranslations.get('continue_btn', lang),
                  isLoading: authState.isLoading,
                  onPressed: _handleRegister,
                ),
                const Spacer(),
                Center(
                  child: TextButton(
                    onPressed: () => context.pop(),
                    child: Text(
                      '${AppTranslations.get('login', lang)} →',
                      style: const TextStyle(fontWeight: FontWeight.w700, color: AppTheme.primary),
                    ),
                  ),
                ),
                const SizedBox(height: 16),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
