import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/theme/app_theme.dart';
import '../../core/l10n/app_translations.dart';
import '../../core/network/api_client.dart';
import '../../core/network/api_endpoints.dart';
import '../../shared/providers/auth_provider.dart';
import '../../shared/widgets/custom_button.dart';
import '../../shared/widgets/custom_text_field.dart';

class SupportScreen extends ConsumerStatefulWidget {
  const SupportScreen({super.key});

  @override
  ConsumerState<SupportScreen> createState() => _SupportScreenState();
}

class _SupportScreenState extends ConsumerState<SupportScreen> {
  final _subjectController = TextEditingController();
  final _descriptionController = TextEditingController();
  bool _isSubmitting = false;
  String? _successMsg;

  @override
  void dispose() {
    _subjectController.dispose();
    _descriptionController.dispose();
    super.dispose();
  }

  Future<void> _handleSubmit() async {
    final subject = _subjectController.text.trim();
    final description = _descriptionController.text.trim();
    if (subject.isEmpty || description.isEmpty) return;

    setState(() => _isSubmitting = true);
    try {
      await ApiClient().dio.post(
        ApiEndpoints.supportCases,
        data: {'subject': subject, 'description': description},
      );
      setState(() {
        _isSubmitting = false;
        _successMsg = 'Support ticket submitted. Our operations desk will review it shortly.';
        _subjectController.clear();
        _descriptionController.clear();
      });
    } catch (_) {
      setState(() => _isSubmitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final lang = ref.watch(languageProvider);

    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        title: Text(AppTranslations.get('support', lang)),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 20.0, vertical: 12.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (_successMsg != null) ...[
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: const Color(0xFFE8F5E9),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: const Color(0xFFA5D6A7)),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.check_circle_outline_rounded, color: AppTheme.success, size: 20),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          _successMsg!,
                          style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppTheme.success),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),
              ],

              const Text(
                'Submit an Inquiry or Dispute',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: AppTheme.primaryText),
              ),
              const SizedBox(height: 4),
              const Text(
                'If you experienced a delayed settlement or wallet discrepancy, please submit your transaction details below.',
                style: TextStyle(fontSize: 13, color: AppTheme.secondaryText),
              ),
              const SizedBox(height: 24),

              CustomTextField(
                label: 'Subject / Transaction Reference',
                hint: 'e.g. Inquiry regarding Zaad transfer of \$50',
                controller: _subjectController,
              ),
              const SizedBox(height: 16),

              CustomTextField(
                label: 'Description & Details',
                hint: 'Provide sender phone, recipient phone, and any details...',
                controller: _descriptionController,
                keyboardType: TextInputType.multiline,
              ),
              const SizedBox(height: 28),

              CustomButton(
                text: 'Submit Support Ticket',
                isLoading: _isSubmitting,
                onPressed: _handleSubmit,
                icon: Icons.send_rounded,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
