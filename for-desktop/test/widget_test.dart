import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:orbitus_desktop/main.dart';

void main() {
  testWidgets('Orbit UI Graphic Painter smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: CustomPaint(
            size: const Size(160, 160),
            painter: OrbitGraphicPainter(progress: 0.5),
          ),
        ),
      ),
    );
    expect(
      find.byWidgetPredicate((w) => w is CustomPaint && w.painter is OrbitGraphicPainter),
      findsOneWidget,
    );
  });
}
