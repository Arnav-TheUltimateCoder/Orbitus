import 'package:flutter/material.dart';
import '../widgets/feature_tile.dart';

class ParentHomeScreen extends StatelessWidget {
  const ParentHomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final features = [
      ('Ward info', 'Attendance, tests, timetable, medical history', Icons.badge_outlined),
      ('Fee payments', 'UPI-ready fee and ward requests', Icons.payments_outlined),
      ('Live conveyance', 'Bus number, conductor, route and tracker', Icons.directions_bus_outlined),
      ('Gate pass', 'Visitor pass and early pickup approvals', Icons.qr_code_2_outlined),
      ('Help desk', 'Raise and track parent support tickets', Icons.support_agent_outlined),
    ];

    return Scaffold(
      appBar: AppBar(title: const Text('Parent Hub')),
      body: ListView.separated(
        padding: const EdgeInsets.all(16),
        itemCount: features.length,
        separatorBuilder: (_, __) => const SizedBox(height: 12),
        itemBuilder: (context, index) {
          final item = features[index];
          return FeatureTile(title: item.$1, subtitle: item.$2, icon: item.$3);
        },
      ),
    );
  }
}
