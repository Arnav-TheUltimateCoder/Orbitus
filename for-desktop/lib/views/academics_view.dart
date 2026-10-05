import 'package:flutter/material.dart';

class AcademicsView extends StatefulWidget {
  const AcademicsView({super.key});

  @override
  State<AcademicsView> createState() => _AcademicsViewState();
}

class _AcademicsViewState extends State<AcademicsView> {
  final List<Map<String, dynamic>> _courses = [
    {
      'code': 'CS-408',
      'title': 'Distributed Systems & Cloud Computing',
      'instructor': 'Dr. Elena Rostova',
      'credits': 4,
      'progress': 0.88,
      'grade': 'A',
      'color': Color(0xFF3B82F6),
      'modules': ['Consensus Protocols (Raft & Paxos)', 'RPC & gRPC Design', 'Fault Tolerance & Replication', 'Serverless Infrastructure'],
    },
    {
      'code': 'AI-302',
      'title': 'Deep Learning & Neural Architectures',
      'instructor': 'Prof. Marcus Vance',
      'credits': 4,
      'progress': 0.94,
      'grade': 'A+',
      'color': Color(0xFFD4AF37),
      'modules': ['Transformers & Self-Attention', 'Convolutional Vision Models', 'Backpropagation & Loss Gradients', 'Generative Adversarial Nets'],
    },
    {
      'code': 'CS-401',
      'title': 'Advanced Algorithms & Complexity Theory',
      'instructor': 'Dr. Sarah Lin',
      'credits': 3,
      'progress': 0.90,
      'grade': 'A',
      'color': Color(0xFF10B981),
      'modules': ['NP-Completeness Reductions', 'Dynamic Programming on Trees', 'Approximation Algorithms', 'Randomized Data Structures'],
    },
    {
      'code': 'PHY-410',
      'title': 'Quantum Computing Principles',
      'instructor': 'Prof. Julian Thorne',
      'credits': 3,
      'progress': 0.82,
      'grade': 'B+',
      'color': Color(0xFF8B5CF6),
      'modules': ['Qubits & Superposition', 'Shor’s & Grover’s Algorithms', 'Quantum Error Correction', 'Decoherence Mitigation'],
    },
  ];

  final List<Map<String, dynamic>> _assignments = [
    {'title': 'Raft Leader Election Algorithm Simulation', 'course': 'CS-408', 'due': 'Tomorrow, 11:59 PM', 'done': false},
    {'title': 'Transformer Multi-Head Attention from Scratch', 'course': 'AI-302', 'due': 'Oct 08, 2026', 'done': true},
    {'title': 'NP-Reduction Proof from 3-SAT to Vertex Cover', 'course': 'CS-401', 'due': 'Oct 11, 2026', 'done': false},
    {'title': 'Quantum Circuit Matrix Formulation Notebook', 'course': 'PHY-410', 'due': 'Oct 15, 2026', 'done': false},
  ];

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header Bar
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Academic Curriculum & Modules',
                    style: TextStyle(color: Colors.white, fontSize: 24, fontWeight: FontWeight.bold),
                  ),
                  SizedBox(height: 4),
                  Text(
                    'Enrolled Semester VIII • Computer Science & Autonomous Systems',
                    style: TextStyle(color: Colors.white54, fontSize: 13),
                  ),
                ],
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                decoration: BoxDecoration(
                  color: const Color(0x22D4AF37),
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: const Color(0x66D4AF37)),
                ),
                child: const Row(
                  children: [
                    Icon(Icons.military_tech_rounded, color: Color(0xFFD4AF37), size: 18),
                    SizedBox(width: 8),
                    Text(
                      'Credits: 14 / 14 Completed',
                      style: TextStyle(color: Color(0xFFD4AF37), fontWeight: FontWeight.bold, fontSize: 12),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 24),

          // Course Grid
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              crossAxisSpacing: 18,
              mainAxisSpacing: 18,
              childAspectRatio: 1.55,
            ),
            itemCount: _courses.length,
            itemBuilder: (context, index) {
              final course = _courses[index];
              return _buildCourseCard(course);
            },
          ),
          const SizedBox(height: 28),

          // Assignments & Deadlines Checklist
          _buildAssignmentsTracker(),
        ],
      ),
    );
  }

  Widget _buildCourseCard(Map<String, dynamic> course) {
    final Color color = course['color'] as Color;
    final double progress = course['progress'] as double;
    final List<String> modules = List<String>.from(course['modules']);

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: const Color(0xFF0D0F14),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white10),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: color.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(6),
                  border: Border.all(color: color.withValues(alpha: 0.4)),
                ),
                child: Text(
                  course['code'] as String,
                  style: TextStyle(color: color, fontSize: 12, fontWeight: FontWeight.bold),
                ),
              ),
              const Spacer(),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: Colors.white.withValues(alpha: 0.06),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  '${course['credits']} Credits',
                  style: const TextStyle(color: Colors.white70, fontSize: 11),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Text(
            course['title'] as String,
            style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
          const SizedBox(height: 4),
          Text(
            'Instructor: ${course['instructor']}',
            style: const TextStyle(color: Colors.white38, fontSize: 12),
          ),
          const Spacer(),

          // Modules Preview
          Text(
            'Current Topic: ${modules.first}',
            style: const TextStyle(color: Colors.white70, fontSize: 12),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
          const SizedBox(height: 10),

          // Progress bar
          Row(
            children: [
              Expanded(
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(4),
                  child: LinearProgressIndicator(
                    value: progress,
                    minHeight: 6,
                    backgroundColor: Colors.white10,
                    valueColor: AlwaysStoppedAnimation<Color>(color),
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Text(
                '${(progress * 100).toInt()}%',
                style: TextStyle(color: color, fontSize: 12, fontWeight: FontWeight.bold),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildAssignmentsTracker() {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: const Color(0xFF0D0F14),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white10),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text(
                'Active Assignments & Deliverables',
                style: TextStyle(color: Colors.white, fontSize: 17, fontWeight: FontWeight.bold),
              ),
              Text(
                '${_assignments.where((a) => a['done'] == true).length} of ${_assignments.length} Completed',
                style: const TextStyle(color: Color(0xFFD4AF37), fontSize: 13, fontWeight: FontWeight.w600),
              ),
            ],
          ),
          const SizedBox(height: 16),
          for (int i = 0; i < _assignments.length; i++) ...[
            InkWell(
              borderRadius: BorderRadius.circular(10),
              onTap: () {
                setState(() {
                  _assignments[i]['done'] = !(_assignments[i]['done'] as bool);
                });
              },
              child: Container(
                margin: const EdgeInsets.only(bottom: 10),
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                decoration: BoxDecoration(
                  color: _assignments[i]['done'] == true ? const Color(0x0E10B981) : const Color(0xFF141722),
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(
                    color: _assignments[i]['done'] == true ? const Color(0x3310B981) : Colors.white10,
                  ),
                ),
                child: Row(
                  children: [
                    Icon(
                      _assignments[i]['done'] == true ? Icons.check_circle_rounded : Icons.radio_button_unchecked_rounded,
                      color: _assignments[i]['done'] == true ? const Color(0xFF10B981) : Colors.white38,
                      size: 20,
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            _assignments[i]['title'] as String,
                            style: TextStyle(
                              color: _assignments[i]['done'] == true ? Colors.white54 : Colors.white,
                              fontSize: 14,
                              fontWeight: FontWeight.w500,
                              decoration: _assignments[i]['done'] == true ? TextDecoration.lineThrough : null,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            'Course: ${_assignments[i]['course']}',
                            style: const TextStyle(color: Colors.white38, fontSize: 11),
                          ),
                        ],
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: Colors.black38,
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text(
                        _assignments[i]['due'] as String,
                        style: TextStyle(
                          color: _assignments[i]['done'] == true ? Colors.white30 : const Color(0xFFF59E0B),
                          fontSize: 12,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}
