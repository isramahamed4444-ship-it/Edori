import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:edori/shared/widgets/demo_badge.dart';
import 'package:edori/shared/widgets/custom_button.dart';

void main() {
  group('Widget Rendering Tests', () {
    testWidgets('DemoBadge renders demo simulation disclaimer', (WidgetTester tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: DemoBadge(),
          ),
        ),
      );

      expect(find.text('DEMO SIMULATION — No real money is transferred'), findsOneWidget);
      expect(find.byIcon(Icons.warning_amber_rounded), findsOneWidget);
    });

    testWidgets('CustomButton renders text and triggers callback when tapped', (WidgetTester tester) async {
      bool tapped = false;

      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: CustomButton(
              text: 'Exchange Now',
              onPressed: () => tapped = true,
            ),
          ),
        ),
      );

      expect(find.text('Exchange Now'), findsOneWidget);
      await tester.tap(find.text('Exchange Now'));
      expect(tapped, isTrue);
    });

    testWidgets('CustomButton shows progress indicator when isLoading is true', (WidgetTester tester) async {
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: CustomButton(
              text: 'Submit',
              isLoading: true,
              onPressed: () {},
            ),
          ),
        ),
      );

      expect(find.byType(CircularProgressIndicator), findsOneWidget);
      expect(find.text('Submit'), findsNothing);
    });
  });
}
