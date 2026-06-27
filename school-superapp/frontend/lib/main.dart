import 'package:flutter/material.dart';
import 'core/theme/app_theme.dart';
import 'presentation/auth/split_login_screen.dart';

void main() {
  runApp(const SchoolSuperApp());
}

class SchoolSuperApp extends StatelessWidget {
  const SchoolSuperApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'School Superapp',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light,
      darkTheme: AppTheme.dark,
      home: const SplitLoginScreen(),
    );
  }
}
