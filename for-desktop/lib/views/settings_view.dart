import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

class SettingsView extends StatefulWidget {
  const SettingsView({super.key});

  @override
  State<SettingsView> createState() => _SettingsViewState();
}

class _SettingsViewState extends State<SettingsView> {
  final TextEditingController _apiKeyController = TextEditingController();
  final TextEditingController _nameController = TextEditingController(text: 'Arnav Shesh');
  final TextEditingController _emailController = TextEditingController(text: 'arnav@orbitus.internal');

  bool _telemetryEnabled = true;
  bool _hardwareAcceleration = true;
  bool _audioChimes = false;
  bool _isSaved = false;

  @override
  void initState() {
    super.initState();
    _loadPreferences();
  }

  Future<void> _loadPreferences() async {
    final prefs = await SharedPreferences.getInstance();
    final savedKey = prefs.getString('orbitus_groq_api_key');
    if (savedKey != null && savedKey.isNotEmpty) {
      _apiKeyController.text = savedKey;
    } else {
      _apiKeyController.text = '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';
    }
  }

  Future<void> _saveSettings() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('orbitus_groq_api_key', _apiKeyController.text.trim());
    setState(() {
      _isSaved = true;
    });
    Future.delayed(const Duration(seconds: 2), () {
      if (mounted) setState(() => _isSaved = false);
    });
  }

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header
          const Text(
            'System Preferences & Hub Configuration',
            style: TextStyle(color: Colors.white, fontSize: 24, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 4),
          const Text(
            'Manage security credentials, neural engine parameters, and native desktop integration',
            style: TextStyle(color: Colors.white54, fontSize: 13),
          ),
          const SizedBox(height: 24),

          // User Profile Card
          _buildProfileCard(),
          const SizedBox(height: 20),

          // AI Neural Engine Settings
          _buildAIConfigCard(),
          const SizedBox(height: 20),

          // Backend Cloud & Supabase Status
          _buildCloudStatusCard(),
          const SizedBox(height: 20),

          // Desktop Engine & Preferences
          _buildDesktopOptionsCard(),
        ],
      ),
    );
  }

  Widget _buildProfileCard() {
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
          const Text(
            'Scholar Identity Profile',
            style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Container(
                width: 60,
                height: 60,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: const Color(0xFF1E2330),
                  border: Border.all(color: const Color(0xFFD4AF37), width: 1.5),
                ),
                child: const Icon(Icons.person_rounded, color: Color(0xFFD4AF37), size: 32),
              ),
              const SizedBox(width: 18),
              Expanded(
                child: Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _nameController,
                        style: const TextStyle(color: Colors.white, fontSize: 14),
                        decoration: InputDecoration(
                          labelText: 'Display Name',
                          labelStyle: const TextStyle(color: Colors.white38),
                          filled: true,
                          fillColor: const Color(0xFF141720),
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
                          contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: TextField(
                        controller: _emailController,
                        style: const TextStyle(color: Colors.white, fontSize: 14),
                        decoration: InputDecoration(
                          labelText: 'Internal Campus ID',
                          labelStyle: const TextStyle(color: Colors.white38),
                          filled: true,
                          fillColor: const Color(0xFF141720),
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
                          contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildAIConfigCard() {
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
              const Icon(Icons.auto_awesome_rounded, color: Color(0xFFD4AF37), size: 20),
              const SizedBox(width: 10),
              const Text(
                'Neural Inference & LLM Authentication',
                style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
              ),
              const Spacer(),
              if (_isSaved)
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                    color: const Color(0x2610B981),
                    borderRadius: BorderRadius.circular(6),
                    border: Border.all(color: const Color(0xFF10B981)),
                  ),
                  child: const Text('Saved!', style: TextStyle(color: Color(0xFF10B981), fontSize: 12)),
                ),
            ],
          ),
          const SizedBox(height: 12),
          const Text(
            'Configure your Groq / LLaMA API Key for ultra-low latency direct inference on Windows without third-party webview intermediaries.',
            style: TextStyle(color: Colors.white54, fontSize: 13),
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _apiKeyController,
                  obscureText: true,
                  style: const TextStyle(color: Colors.white, fontSize: 14),
                  decoration: InputDecoration(
                    labelText: 'Groq API Key (gsk_...)',
                    labelStyle: const TextStyle(color: Colors.white38),
                    filled: true,
                    fillColor: const Color(0xFF141720),
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
                    contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                  ),
                ),
              ),
              const SizedBox(width: 12),
              ElevatedButton.icon(
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFFD4AF37),
                  foregroundColor: Colors.black,
                  padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                ),
                onPressed: _saveSettings,
                icon: const Icon(Icons.save_rounded, size: 16),
                label: const Text('Save Key', style: TextStyle(fontWeight: FontWeight.bold)),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildCloudStatusCard() {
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
          const Row(
            children: [
              Icon(Icons.cloud_done_rounded, color: Color(0xFF10B981), size: 20),
              SizedBox(width: 10),
              Text(
                'Supabase Cloud Telemetry',
                style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
              ),
              Spacer(),
              Text(
                'STATUS: CONNECTED',
                style: TextStyle(color: Color(0xFF10B981), fontWeight: FontWeight.bold, fontSize: 11),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: const Color(0xFF07080B),
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: Colors.white10),
            ),
            child: const Row(
              children: [
                Icon(Icons.dns_rounded, color: Colors.white38, size: 16),
                SizedBox(width: 10),
                Expanded(
                  child: Text(
                    'https://avjwebzvbttuglasiied.supabase.co (Active JWT Session)',
                    style: TextStyle(color: Colors.white70, fontSize: 12, fontFamily: 'Consolas'),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildDesktopOptionsCard() {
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
          const Text(
            'Hardware & Native Desktop Controls',
            style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 12),
          SwitchListTile(
            contentPadding: EdgeInsets.zero,
            title: const Text('GPU Hardware Rendering Acceleration', style: TextStyle(color: Colors.white, fontSize: 14)),
            subtitle: const Text('Accelerates Flutter Impeller / Skia engine on Windows', style: TextStyle(color: Colors.white38, fontSize: 12)),
            value: _hardwareAcceleration,
            activeColor: const Color(0xFFD4AF37),
            onChanged: (val) => setState(() => _hardwareAcceleration = val),
          ),
          const Divider(color: Colors.white10),
          SwitchListTile(
            contentPadding: EdgeInsets.zero,
            title: const Text('Anonymous Academic Telemetry', style: TextStyle(color: Colors.white, fontSize: 14)),
            subtitle: const Text('Report crash logs to improve Orbitus platform stability', style: TextStyle(color: Colors.white38, fontSize: 12)),
            value: _telemetryEnabled,
            activeColor: const Color(0xFFD4AF37),
            onChanged: (val) => setState(() => _telemetryEnabled = val),
          ),
          const Divider(color: Colors.white10),
          SwitchListTile(
            contentPadding: EdgeInsets.zero,
            title: const Text('Audio Haptic Chimes', style: TextStyle(color: Colors.white, fontSize: 14)),
            subtitle: const Text('Play subtle sound upon neural message generation and notice broadcast', style: TextStyle(color: Colors.white38, fontSize: 12)),
            value: _audioChimes,
            activeColor: const Color(0xFFD4AF37),
            onChanged: (val) => setState(() => _audioChimes = val),
          ),
          const SizedBox(height: 16),
          const Text(
            'Orbitus Desktop v1.0.0 Native • Flutter 3.29.0 • Engine Dart 3.7.0 • Microsoft Windows x64',
            style: TextStyle(color: Colors.white24, fontSize: 11),
          ),
        ],
      ),
    );
  }
}
