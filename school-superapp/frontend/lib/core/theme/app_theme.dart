import 'package:flutter/material.dart';

class AppTheme {
  static const Color accent = Color(0xFF177E75);
  static const Color lightBg = Color(0xFFF8F5FF);
  static const Color darkBg = Color(0xFF15181D);

  static ThemeData get light {
    return ThemeData(
      colorScheme: ColorScheme.fromSeed(seedColor: accent, brightness: Brightness.light),
      scaffoldBackgroundColor: lightBg,
      useMaterial3: true,
      fontFamily: 'Roboto',
    );
  }

  static ThemeData get dark {
    return ThemeData(
      colorScheme: ColorScheme.fromSeed(seedColor: accent, brightness: Brightness.dark),
      scaffoldBackgroundColor: darkBg,
      useMaterial3: true,
      fontFamily: 'Roboto',
    );
  }
}
