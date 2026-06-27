import 'package:flutter/material.dart';
import '../widgets/feature_tile.dart';

class TeacherHomeScreen extends StatelessWidget {
  const TeacherHomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final features = [
      ('One tap attendance', 'Fast class attendance matrix', Icons.touch_app_outlined),
      ('DPP broadcaster', 'Send homework to students and parents', Icons.campaign_outlined),
      ('Syllabus progress', 'Dynamic completion tracker', Icons.timeline_outlined),
      ('Feedback zone', 'Student and parent response inbox', Icons.forum_outlined),
      ('HRMS', 'Leave, schedule, reminders, emergencies', Icons.work_outline),
    ];

    return Scaffold(
      appBar: AppBar(title: const Text('Teacher Hub')),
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
