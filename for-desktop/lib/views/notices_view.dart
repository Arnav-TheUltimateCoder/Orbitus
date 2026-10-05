import 'package:flutter/material.dart';

class NoticesView extends StatefulWidget {
  const NoticesView({super.key});

  @override
  State<NoticesView> createState() => _NoticesViewState();
}

class _NoticesViewState extends State<NoticesView> {
  String _selectedCategory = 'All';
  String _searchQuery = '';
  final TextEditingController _searchController = TextEditingController();

  final List<Map<String, dynamic>> _notices = [
    {
      'title': 'Final Examination Timetable & Examination Hall Allocation',
      'category': 'Urgent',
      'date': 'Oct 04, 2026',
      'author': 'Office of Academic Affairs',
      'body': 'The semester examination schedule for all undergraduate and graduate engineering disciplines has been ratified. Students must verify their seat allocations in Hall Turing and Gauss by Friday.',
      'priority': 'High',
    },
    {
      'title': 'Orbitus Annual Hackathon 2026: Quantum & Autonomous Systems',
      'category': 'Events',
      'date': 'Oct 02, 2026',
      'author': 'Innovation & Robotics Club',
      'body': '48-hour hardware and AI development marathon with \$15,000 in computational grant prizes. Teams of up to 4 scholars may register before Oct 15th.',
      'priority': 'Medium',
    },
    {
      'title': 'High-Performance GPU Cluster Scheduled Maintenance',
      'category': 'System',
      'date': 'Sep 30, 2026',
      'author': 'Infrastructure Operations',
      'body': 'NVIDIA H100 computational nodes will undergo maintenance on Sunday from 02:00 UTC to 06:00 UTC. Long-running training jobs will be snapshotted and resumed automatically.',
      'priority': 'Info',
    },
    {
      'title': 'Scholarship & Research Fellowship Grant Applications Open',
      'category': 'Academics',
      'date': 'Sep 28, 2026',
      'author': 'Dean of Research',
      'body': 'Applications for the 2026/2027 Autonomous Systems Excellence Fellowship are now accepting proposals. Submit your project abstracts through the Academic Hub.',
      'priority': 'Medium',
    },
  ];

  final List<String> _categories = ['All', 'Urgent', 'Academics', 'Events', 'System'];

  void _showAddNoticeDialog() {
    final titleController = TextEditingController();
    final bodyController = TextEditingController();
    String category = 'Academics';

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setDialogState) => AlertDialog(
          backgroundColor: const Color(0xFF11141D),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
            side: const BorderSide(color: Color(0x33D4AF37)),
          ),
          title: const Row(
            children: [
              Icon(Icons.campaign_rounded, color: Color(0xFFD4AF37), size: 22),
              SizedBox(width: 10),
              Text('Broadcast Campus Notice', style: TextStyle(color: Colors.white, fontSize: 16)),
            ],
          ),
          content: SizedBox(
            width: 480,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                TextField(
                  controller: titleController,
                  style: const TextStyle(color: Colors.white, fontSize: 14),
                  decoration: InputDecoration(
                    labelText: 'Notice Headline',
                    labelStyle: const TextStyle(color: Colors.white54),
                    filled: true,
                    fillColor: const Color(0xFF090B10),
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
                  ),
                ),
                const SizedBox(height: 14),
                Row(
                  children: [
                    const Text('Category: ', style: TextStyle(color: Colors.white70)),
                    const SizedBox(width: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10),
                      decoration: BoxDecoration(
                        color: const Color(0xFF090B10),
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: Colors.white24),
                      ),
                      child: DropdownButtonHideUnderline(
                        child: DropdownButton<String>(
                          value: category,
                          dropdownColor: const Color(0xFF141720),
                          style: const TextStyle(color: Color(0xFFD4AF37), fontSize: 13),
                          items: ['Urgent', 'Academics', 'Events', 'System']
                              .map((c) => DropdownMenuItem(value: c, child: Text(c)))
                              .toList(),
                          onChanged: (val) {
                            if (val != null) setDialogState(() => category = val);
                          },
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 14),
                TextField(
                  controller: bodyController,
                  maxLines: 4,
                  style: const TextStyle(color: Colors.white, fontSize: 14),
                  decoration: InputDecoration(
                    labelText: 'Notice Content & Instructions',
                    labelStyle: const TextStyle(color: Colors.white54),
                    filled: true,
                    fillColor: const Color(0xFF090B10),
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
                  ),
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: const Text('Cancel', style: TextStyle(color: Colors.white54)),
            ),
            ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFFD4AF37),
                foregroundColor: Colors.black,
              ),
              onPressed: () {
                final t = titleController.text.trim();
                final b = bodyController.text.trim();
                if (t.isNotEmpty && b.isNotEmpty) {
                  setState(() {
                    _notices.insert(0, {
                      'title': t,
                      'category': category,
                      'date': 'Just now',
                      'author': 'Administrator (You)',
                      'body': b,
                      'priority': category == 'Urgent' ? 'High' : 'Medium',
                    });
                  });
                  Navigator.pop(ctx);
                }
              },
              child: const Text('Publish Broadcast', style: TextStyle(fontWeight: FontWeight.bold)),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _notices.where((n) {
      final matchesCat = _selectedCategory == 'All' || n['category'] == _selectedCategory;
      final matchesQuery = _searchQuery.isEmpty ||
          n['title'].toString().toLowerCase().contains(_searchQuery.toLowerCase()) ||
          n['body'].toString().toLowerCase().contains(_searchQuery.toLowerCase());
      return matchesCat && matchesQuery;
    }).toList();

    return SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Top Header & Broadcast Action
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Campus Notice Bulletin',
                    style: TextStyle(color: Colors.white, fontSize: 24, fontWeight: FontWeight.bold),
                  ),
                  SizedBox(height: 4),
                  Text(
                    'Official academic communiqués, emergency alerts, and community feeds',
                    style: TextStyle(color: Colors.white54, fontSize: 13),
                  ),
                ],
              ),
              ElevatedButton.icon(
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFFD4AF37),
                  foregroundColor: Colors.black,
                  padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                ),
                onPressed: _showAddNoticeDialog,
                icon: const Icon(Icons.add_rounded, size: 18),
                label: const Text('Post Notice', style: TextStyle(fontWeight: FontWeight.bold)),
              ),
            ],
          ),
          const SizedBox(height: 20),

          // Search & Filter Tabs
          Row(
            children: [
              Expanded(
                child: Container(
                  height: 44,
                  decoration: BoxDecoration(
                    color: const Color(0xFF0D0F14),
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: Colors.white12),
                  ),
                  child: TextField(
                    controller: _searchController,
                    style: const TextStyle(color: Colors.white, fontSize: 13),
                    onChanged: (val) => setState(() => _searchQuery = val),
                    decoration: const InputDecoration(
                      hintText: 'Search announcements, advisories, keywords...',
                      hintStyle: TextStyle(color: Colors.white30, fontSize: 13),
                      prefixIcon: Icon(Icons.search_rounded, color: Colors.white38, size: 20),
                      border: InputBorder.none,
                      contentPadding: EdgeInsets.symmetric(vertical: 12),
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 16),
              Wrap(
                spacing: 8,
                children: _categories.map((cat) {
                  final isSelected = _selectedCategory == cat;
                  return ChoiceChip(
                    label: Text(cat),
                    selected: isSelected,
                    selectedColor: const Color(0xFFD4AF37),
                    backgroundColor: const Color(0xFF0D0F14),
                    side: BorderSide(color: isSelected ? Colors.transparent : Colors.white12),
                    labelStyle: TextStyle(
                      color: isSelected ? Colors.black : Colors.white70,
                      fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
                      fontSize: 12,
                    ),
                    onSelected: (_) => setState(() => _selectedCategory = cat),
                  );
                }).toList(),
              ),
            ],
          ),
          const SizedBox(height: 24),

          // Notice Cards List
          if (filtered.isEmpty)
            Container(
              padding: const EdgeInsets.all(40),
              alignment: Alignment.center,
              child: const Column(
                children: [
                  Icon(Icons.inbox_rounded, color: Colors.white24, size: 48),
                  SizedBox(height: 12),
                  Text('No matching notices found', style: TextStyle(color: Colors.white54, fontSize: 14)),
                ],
              ),
            )
          else
            ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: filtered.length,
              separatorBuilder: (_, __) => const SizedBox(height: 14),
              itemBuilder: (context, index) {
                final notice = filtered[index];
                return _buildNoticeCard(notice);
              },
            ),
        ],
      ),
    );
  }

  Widget _buildNoticeCard(Map<String, dynamic> notice) {
    Color badgeColor;
    switch (notice['priority']) {
      case 'High':
        badgeColor = const Color(0xFFEF4444); // Red
        break;
      case 'Medium':
        badgeColor = const Color(0xFFD4AF37); // Gold
        break;
      default:
        badgeColor = const Color(0xFF3B82F6); // Blue
    }

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: const Color(0xFF0D0F14),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(
          color: notice['priority'] == 'High' ? const Color(0x44EF4444) : Colors.white10,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: badgeColor.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(6),
                  border: Border.all(color: badgeColor.withValues(alpha: 0.4)),
                ),
                child: Text(
                  notice['category'] as String,
                  style: TextStyle(color: badgeColor, fontSize: 11, fontWeight: FontWeight.bold),
                ),
              ),
              const SizedBox(width: 10),
              Text(
                notice['author'] as String,
                style: const TextStyle(color: Colors.white38, fontSize: 12),
              ),
              const Spacer(),
              Text(
                notice['date'] as String,
                style: const TextStyle(color: Colors.white30, fontSize: 12),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Text(
            notice['title'] as String,
            style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          Text(
            notice['body'] as String,
            style: const TextStyle(color: Colors.white70, fontSize: 13, height: 1.5),
          ),
        ],
      ),
    );
  }
}
