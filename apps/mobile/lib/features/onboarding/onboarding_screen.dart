import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_theme.dart';
import '../../core/l10n/app_translations.dart';
import '../../shared/providers/auth_provider.dart';
import '../../shared/widgets/custom_button.dart';

class OnboardingScreen extends ConsumerWidget {
  const OnboardingScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final lang = ref.watch(languageProvider);

    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        actions: [
          TextButton.icon(
            onPressed: () {
              final newLang = lang == 'so' ? 'en' : 'so';
              ref.read(languageProvider.notifier).state = newLang;
            },
            icon: const Icon(Icons.language, size: 18, color: AppTheme.primary),
            label: Text(
              lang == 'so' ? 'English' : 'Somali',
              style: const TextStyle(fontWeight: FontWeight.w700, color: AppTheme.primary, fontSize: 13),
            ),
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              const Spacer(),
              // Visual Illustration Box
              Container(
                width: 140,
                height: 140,
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [AppTheme.primary, AppTheme.secondary],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(36),
                  boxShadow: [
                    BoxShadow(
                      color: AppTheme.primary.withValues(alpha: 0.25),
                      blurRadius: 24,
                      offset: const Offset(0, 10),
                    ),
                  ],
                ),
                child: const Center(
                  child: Icon(Icons.swap_horiz_rounded, size: 72, color: Colors.white),
                ),
              ),
              const SizedBox(height: 36),
              const Text(
                'EDORI',
                style: TextStyle(
                  color: AppTheme.primary,
                  fontSize: 32,
                  fontWeight: FontWeight.w900,
                  letterSpacing: 1.5,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                AppTranslations.get('tagline', lang),
                style: const TextStyle(
                  color: AppTheme.secondaryText,
                  fontSize: 16,
                  fontWeight: FontWeight.w500,
                ),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 20),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: AppTheme.border),
                ),
                child: const Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text('Zaad', style: TextStyle(fontWeight: FontWeight.w800, color: AppTheme.zaadGreen)),
                    Padding(
                      padding: EdgeInsets.symmetric(horizontal: 8.0),
                      child: Icon(Icons.swap_horiz, size: 18, color: AppTheme.secondaryText),
                    ),
                    Text('eDahab', style: TextStyle(fontWeight: FontWeight.w800, color: AppTheme.edahabRed)),
                  ],
                ),
              ),
              const Spacer(),
              CustomButton(
                text: AppTranslations.get('register', lang),
                onPressed: () => context.push('/register'),
              ),
              const SizedBox(height: 12),
              CustomButton(
                text: AppTranslations.get('login', lang),
                isOutlined: true,
                onPressed: () => context.push('/login'),
              ),
              const SizedBox(height: 16),
            ],
          ),
        ),
      ),
    );
  }
}
