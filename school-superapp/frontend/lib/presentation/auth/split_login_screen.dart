import 'package:flutter/material.dart';
import '../student/student_home_screen.dart';
import '../parent/parent_home_screen.dart';
import '../teacher/teacher_home_screen.dart';
import '../widgets/frosted_card.dart';

class SplitLoginScreen extends StatelessWidget {
  const SplitLoginScreen({super.key});

  void _openRole(BuildContext context, Widget screen) {
    Navigator.of(context).push(MaterialPageRoute(builder: (_) => screen));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('School Superapp', style: Theme.of(context).textTheme.displaySmall),
              const SizedBox(height: 10),
              Text('Choose your campus lane', style: Theme.of(context).textTheme.bodyLarge),
              const SizedBox(height: 28),
              FrostedCard(
                child: Column(
                  children: [
                    ListTile(
                      title: const Text('Management and Admin'),
                      subtitle: const Text('Institution controls, fee settings, HRMS'),
                      trailing: const Icon(Icons.admin_panel_settings_outlined),
                      onTap: () => _openRole(context, const TeacherHomeScreen()),
                    ),
                    ListTile(
                      title: const Text('Student'),
                      subtitle: const Text('Homework, tests, storage, communities'),
                      trailing: const Icon(Icons.school_outlined),
                      onTap: () => _openRole(context, const StudentHomeScreen()),
                    ),
                    ListTile(
                      title: const Text('Parent'),
                      subtitle: const Text('Fees, bus, gate pass, leave, help desk'),
                      trailing: const Icon(Icons.family_restroom_outlined),
                      onTap: () => _openRole(context, const ParentHomeScreen()),
                    ),
                    ListTile(
                      title: const Text('Teacher'),
                      subtitle: const Text('Attendance, DPP broadcaster, feedback'),
                      trailing: const Icon(Icons.co_present_outlined),
                      onTap: () => _openRole(context, const TeacherHomeScreen()),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
