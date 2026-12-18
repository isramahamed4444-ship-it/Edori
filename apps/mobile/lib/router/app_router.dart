import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../features/splash/splash_screen.dart';
import '../features/onboarding/onboarding_screen.dart';
import '../features/auth/login_screen.dart';
import '../features/auth/register_screen.dart';
import '../features/auth/otp_screen.dart';
import '../features/home/home_screen.dart';
import '../features/exchange/exchange_screen.dart';
import '../features/exchange/quote_screen.dart';
import '../features/exchange/processing_screen.dart';
import '../features/exchange/receipt_screen.dart';
import '../features/transactions/history_screen.dart';
import '../features/transactions/transaction_detail_screen.dart';
import '../features/profile/profile_screen.dart';
import '../features/support/support_screen.dart';
import '../features/shell/app_shell.dart';
import '../core/models/quote_model.dart';
import '../core/models/transaction_model.dart';

// Custom slide-up page transition
CustomTransitionPage<void> _buildSlideTransitionPage({
  required Widget child,
  required GoRouterState state,
}) {
  return CustomTransitionPage<void>(
    key: state.pageKey,
    child: child,
    transitionsBuilder: (context, animation, secondaryAnimation, child) {
      final curvedAnimation = CurvedAnimation(
        parent: animation,
        curve: Curves.easeOutCubic,
        reverseCurve: Curves.easeInCubic,
      );
      return SlideTransition(
        position: Tween<Offset>(
          begin: const Offset(0.0, 0.06),
          end: Offset.zero,
        ).animate(curvedAnimation),
        child: FadeTransition(
          opacity: curvedAnimation,
          child: child,
        ),
      );
    },
    transitionDuration: const Duration(milliseconds: 300),
    reverseTransitionDuration: const Duration(milliseconds: 250),
  );
}

// Custom fade page transition for tab switches
CustomTransitionPage<void> _buildFadeTransitionPage({
  required Widget child,
  required GoRouterState state,
}) {
  return CustomTransitionPage<void>(
    key: state.pageKey,
    child: child,
    transitionsBuilder: (context, animation, secondaryAnimation, child) {
      return FadeTransition(
        opacity: CurvedAnimation(parent: animation, curve: Curves.easeInOut),
        child: child,
      );
    },
    transitionDuration: const Duration(milliseconds: 200),
  );
}

final appRouter = GoRouter(
  initialLocation: '/',
  routes: [
    // Pre-auth routes (no bottom nav)
    GoRoute(
      path: '/',
      pageBuilder: (context, state) => _buildFadeTransitionPage(
        child: const SplashScreen(),
        state: state,
      ),
    ),
    GoRoute(
      path: '/onboarding',
      pageBuilder: (context, state) => _buildSlideTransitionPage(
        child: const OnboardingScreen(),
        state: state,
      ),
    ),
    GoRoute(
      path: '/login',
      pageBuilder: (context, state) => _buildSlideTransitionPage(
        child: const LoginScreen(),
        state: state,
      ),
    ),
    GoRoute(
      path: '/register',
      pageBuilder: (context, state) => _buildSlideTransitionPage(
        child: const RegisterScreen(),
        state: state,
      ),
    ),
    GoRoute(
      path: '/otp',
      pageBuilder: (context, state) => _buildSlideTransitionPage(
        child: const OtpScreen(),
        state: state,
      ),
    ),

    // Main app shell with bottom navigation
    StatefulShellRoute.indexedStack(
      builder: (context, state, navigationShell) {
        return AppShell(navigationShell: navigationShell);
      },
      branches: [
        // Branch 0: Home
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/home',
              pageBuilder: (context, state) => _buildFadeTransitionPage(
                child: const HomeScreen(),
                state: state,
              ),
            ),
          ],
        ),
        // Branch 1: Exchange
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/exchange',
              pageBuilder: (context, state) => _buildFadeTransitionPage(
                child: const ExchangeScreen(),
                state: state,
              ),
            ),
          ],
        ),
        // Branch 2: History
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/history',
              pageBuilder: (context, state) => _buildFadeTransitionPage(
                child: const HistoryScreen(),
                state: state,
              ),
            ),
          ],
        ),
        // Branch 3: Profile
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/profile',
              pageBuilder: (context, state) => _buildFadeTransitionPage(
                child: const ProfileScreen(),
                state: state,
              ),
            ),
          ],
        ),
      ],
    ),

    // Modal/overlay routes (outside the shell, full-screen)
    GoRoute(
      path: '/quote',
      pageBuilder: (context, state) {
        final quote = state.extra as QuoteModel;
        return _buildSlideTransitionPage(
          child: QuoteScreen(quote: quote),
          state: state,
        );
      },
    ),
    GoRoute(
      path: '/processing',
      pageBuilder: (context, state) {
        final data = state.extra as Map<String, dynamic>;
        return _buildSlideTransitionPage(
          child: ProcessingScreen(
            quote: data['quote'] as QuoteModel,
            sourcePhone: data['sourcePhone'] as String,
            destPhone: data['destPhone'] as String,
          ),
          state: state,
        );
      },
    ),
    GoRoute(
      path: '/receipt',
      pageBuilder: (context, state) {
        final tx = state.extra as TransactionModel;
        return _buildSlideTransitionPage(
          child: ReceiptScreen(transaction: tx),
          state: state,
        );
      },
    ),
    GoRoute(
      path: '/transaction/:id',
      pageBuilder: (context, state) {
        final id = state.pathParameters['id']!;
        return _buildSlideTransitionPage(
          child: TransactionDetailScreen(transactionId: id),
          state: state,
        );
      },
    ),
    GoRoute(
      path: '/support',
      pageBuilder: (context, state) => _buildSlideTransitionPage(
        child: const SupportScreen(),
        state: state,
      ),
    ),
  ],
);
