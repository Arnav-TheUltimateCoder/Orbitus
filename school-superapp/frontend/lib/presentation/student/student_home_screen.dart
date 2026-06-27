import 'package:flutter/material.dart';
import '../widgets/feature_tile.dart';

class StudentHomeScreen extends StatelessWidget {
  const StudentHomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final features = [
      ('DPP and homework', 'Notifications and submission tracker', Icons.task_alt_outlined),
      ('Test feedback', 'Results with teacher comments', Icons.bar_chart_outlined),
      ('Self storage', 'Private notes, files, and reminders', Icons.folder_outlined),
      ('Peer collab', 'Policy-safe student communities', Icons.groups_outlined),
      ('Student council', 'Polls, nominations, and updates', Icons.how_to_vote_outlined),
    ];

    return Scaffold(
      appBar: AppBar(title: const Text('Student Hub')),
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
