import 'package:flutter/material.dart';

class DashboardView extends StatelessWidget {
  final Function(int) onNavigate;

  const DashboardView({super.key, required this.onNavigate});

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Welcome Banner
          _buildWelcomeBanner(context),
          const SizedBox(height: 24),

          // KPI Metric Cards
          _buildMetricsGrid(),
          const SizedBox(height: 28),

          // Main Split: Academic Analytics & Upcoming Agenda
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                flex: 3,
                child: _buildAcademicPerformanceCard(),
              ),
              const SizedBox(width: 20),
              Expanded(
                flex: 2,
                child: _buildUpcomingScheduleCard(),
              ),
            ],
          ),
          const SizedBox(height: 24),

          // Recent Activity & System Logs
          _buildRecentActivitySection(),
        ],
      ),
    );
  }

  Widget _buildWelcomeBanner(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        gradient: const LinearGradient(
          colors: [Color(0xFF161922), Color(0xFF0C0E14)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        border: Border.all(color: const Color(0x33D4AF37), width: 1.2),
        boxShadow: const [
          BoxShadow(
            color: Color(0x1AD4AF37),
            blurRadius: 24,
            offset: Offset(0, 4),
          ),
        ],
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: const Color(0x26D4AF37),
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(color: const Color(0x66D4AF37)),
                      ),
                      child: const Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(Icons.shield_rounded, color: Color(0xFFD4AF37), size: 14),
                          SizedBox(width: 6),
                          Text(
                            'CAMPUS NEXUS ONLINE',
                            style: TextStyle(
                              color: Color(0xFFD4AF37),
                              fontSize: 11,
                              fontWeight: FontWeight.bold,
                              letterSpacing: 1.2,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                const Text(
                  'Welcome to Orbitus Terminal',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 26,
                    fontWeight: FontWeight.w900,
                    letterSpacing: -0.5,
                  ),
                ),
                const SizedBox(height: 6),
                const Text(
                  'All academic clusters, neural study nodes, and campus schedules are synchronized.',
                  style: TextStyle(color: Colors.white60, fontSize: 13),
                ),
              ],
            ),
          ),
          ElevatedButton.icon(
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFFD4AF37),
              foregroundColor: Colors.black,
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
            ),
            onPressed: () => onNavigate(1), // Go to AI
            icon: const Icon(Icons.auto_awesome_rounded, size: 18),
            label: const Text(
              'Launch Neural AI',
              style: TextStyle(fontWeight: FontWeight.bold),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMetricsGrid() {
    return LayoutBuilder(
      builder: (context, constraints) {
        final double cardWidth = (constraints.maxWidth - (3 * 16)) / 4;
        return Wrap(
          spacing: 16,
          runSpacing: 16,
          children: [
            _buildMetricCard(
              title: 'Total Enrolled',
              value: '1,428',
              change: '+14% this semester',
              isPositive: true,
              icon: Icons.people_alt_rounded,
              accentColor: const Color(0xFF3B82F6),
              width: cardWidth,
            ),
            _buildMetricCard(
              title: 'Average Attendance',
              value: '95.2%',
              change: '+2.4% vs benchmark',
              isPositive: true,
              icon: Icons.fact_check_rounded,
              accentColor: const Color(0xFF10B981),
              width: cardWidth,
            ),
            _buildMetricCard(
              title: 'Academic GPA',
              value: '3.86 / 4.0',
              change: 'Tier A+ Standing',
              isPositive: true,
              icon: Icons.workspace_premium_rounded,
              accentColor: const Color(0xFFD4AF37),
              width: cardWidth,
            ),
            _buildMetricCard(
              title: 'Pending Submissions',
              value: '6 Tasks',
              change: '2 due today',
              isPositive: false,
              icon: Icons.assignment_late_rounded,
              accentColor: const Color(0xFFF59E0B),
              width: cardWidth,
            ),
          ],
        );
      },
    );
  }

  Widget _buildMetricCard({
    required String title,
    required String value,
    required String change,
    required bool isPositive,
    required IconData icon,
    required Color accentColor,
    required double width,
  }) {
    return Container(
      width: width,
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: const Color(0xFF0D0F14),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: Colors.white10),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  title,
                  style: const TextStyle(color: Colors.white54, fontSize: 13, fontWeight: FontWeight.w500),
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              const SizedBox(width: 8),
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: accentColor.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Icon(icon, color: accentColor, size: 18),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Text(
            value,
            style: const TextStyle(
              color: Colors.white,
              fontSize: 24,
              fontWeight: FontWeight.w800,
            ),
          ),
          const SizedBox(height: 6),
          Row(
            children: [
              Icon(
                isPositive ? Icons.trending_up_rounded : Icons.schedule_rounded,
                color: isPositive ? const Color(0xFF10B981) : const Color(0xFFF59E0B),
                size: 14,
              ),
              const SizedBox(width: 4),
              Expanded(
                child: Text(
                  change,
                  style: TextStyle(
                    color: isPositive ? const Color(0xFF10B981) : const Color(0xFFF59E0B),
                    fontSize: 12,
                    fontWeight: FontWeight.w500,
                  ),
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildAcademicPerformanceCard() {
    final courses = [
      {'name': 'Distributed Systems & Cloud Computing', 'code': 'CS-408', 'score': 0.94, 'grade': 'A+'},
      {'name': 'Deep Learning & Neural Architectures', 'code': 'AI-302', 'score': 0.89, 'grade': 'A'},
      {'name': 'Advanced Algorithms & Complexity', 'code': 'CS-401', 'score': 0.91, 'grade': 'A'},
      {'name': 'Quantum Computing Principles', 'code': 'PHY-410', 'score': 0.85, 'grade': 'B+'},
    ];

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: const Color(0xFF0D0F14),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: Colors.white10),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Expanded(
                child: Text(
                  'Academic Mastery & Course Progress',
                  style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              const SizedBox(width: 8),
              TextButton(
                onPressed: () => onNavigate(2),
                child: const Text('View All', style: TextStyle(color: Color(0xFFD4AF37))),
              ),
            ],
          ),
          const SizedBox(height: 16),
          for (final course in courses) ...[
            Padding(
              padding: const EdgeInsets.only(bottom: 14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Text(
                          '${course['name']} (${course['code']})',
                          style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.w500),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      const SizedBox(width: 8),
                      Text(
                        '${((course['score'] as double) * 100).toInt()}% • ${course['grade']}',
                        style: const TextStyle(color: Color(0xFFD4AF37), fontSize: 13, fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  ClipRRect(
                    borderRadius: BorderRadius.circular(4),
                    child: LinearProgressIndicator(
                      value: course['score'] as double,
                      minHeight: 6,
                      backgroundColor: Colors.white10,
                      valueColor: const AlwaysStoppedAnimation<Color>(Color(0xFFD4AF37)),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildUpcomingScheduleCard() {
    final schedule = [
      {'time': '09:30 AM', 'title': 'Machine Learning Lab', 'room': 'Lab Turing-3', 'status': 'Next'},
      {'time': '11:15 AM', 'title': 'Algorithms Discussion', 'room': 'Hall Gauss', 'status': 'Upcoming'},
      {'time': '02:00 PM', 'title': 'Cloud Infrastructure Seminar', 'room': 'Auditorium A', 'status': 'Upcoming'},
      {'time': '04:30 PM', 'title': 'Study Group with Neural AI', 'room': 'Virtual Node', 'status': 'Scheduled'},
    ];

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: const Color(0xFF0D0F14),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: Colors.white10),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            "Today's Schedule",
            style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),
          for (final item in schedule) ...[
            Container(
              margin: const EdgeInsets.only(bottom: 12),
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: item['status'] == 'Next' ? const Color(0x1AD4AF37) : const Color(0xFF141720),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(
                  color: item['status'] == 'Next' ? const Color(0x44D4AF37) : Colors.white10,
                ),
              ),
              child: Row(
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: Colors.black45,
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Text(
                      item['time']!,
                      style: const TextStyle(color: Colors.white70, fontSize: 11, fontWeight: FontWeight.bold),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          item['title']!,
                          style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.w600),
                        ),
                        Text(
                          item['room']!,
                          style: const TextStyle(color: Colors.white38, fontSize: 11),
                        ),
                      ],
                    ),
                  ),
                  if (item['status'] == 'Next')
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                      decoration: BoxDecoration(
                        color: const Color(0xFFD4AF37),
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: const Text(
                        'NOW',
                        style: TextStyle(color: Colors.black, fontSize: 9, fontWeight: FontWeight.bold),
                      ),
                    ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildRecentActivitySection() {
    final activities = [
      {'icon': Icons.notifications_active_rounded, 'color': Color(0xFF3B82F6), 'text': 'Notice published: Mid-term examination timetable now live', 'time': '12 mins ago'},
      {'icon': Icons.auto_awesome_rounded, 'color': Color(0xFFD4AF37), 'text': 'Neural AI generated summary for Distributed Systems Chapter 8', 'time': '1 hour ago'},
      {'icon': Icons.check_circle_rounded, 'color': Color(0xFF10B981), 'text': 'Assignment submission recorded: Neural Network Optimization', 'time': '3 hours ago'},
    ];

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: const Color(0xFF0D0F14),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: Colors.white10),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Campus Event Telemetry',
            style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 14),
          for (final act in activities)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 8),
              child: Row(
                children: [
                  Icon(act['icon'] as IconData, color: act['color'] as Color, size: 18),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      act['text'] as String,
                      style: const TextStyle(color: Colors.white70, fontSize: 13),
                    ),
                  ),
                  Text(
                    act['time'] as String,
                    style: const TextStyle(color: Colors.white30, fontSize: 12),
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}
