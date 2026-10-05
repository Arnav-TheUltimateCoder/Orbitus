import 'dart:async';
import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import 'package:webview_windows/webview_windows.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const OrbitusDesktopApp());
}

class OrbitusDesktopApp extends StatelessWidget {
  const OrbitusDesktopApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Orbitus',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        brightness: Brightness.dark,
        scaffoldBackgroundColor: const Color(0xFF050505),
        colorScheme: const ColorScheme.dark(
          primary: Color(0xFFD4AF37),
          surface: Color(0xFF050505),
        ),
        fontFamily: 'Segoe UI',
      ),
      home: const OrbitusWebShell(),
    );
  }
}

class OrbitusWebShell extends StatefulWidget {
  const OrbitusWebShell({super.key});

  @override
  State<OrbitusWebShell> createState() => _OrbitusWebShellState();
}

class _OrbitusWebShellState extends State<OrbitusWebShell>
    with SingleTickerProviderStateMixin {
  final WebviewController _controller = WebviewController();

  // Primary deployed URL
  String _webUrl = 'https://orbitus.onrender.com';

  bool _isInitialized = false;
  bool _isLoading = true;
  bool _hasInternet = true;
  bool _isChecking = false;

  Timer? _autoReconnectTimer;
  late AnimationController _orbitController;

  @override
  void initState() {
    super.initState();
    _orbitController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 4),
    )..repeat();

    _loadSavedUrl().then((_) {
      _startApp();
    });

    // Automatically check connection every 5 seconds if offline
    _autoReconnectTimer = Timer.periodic(const Duration(seconds: 5), (_) {
      if (!_hasInternet) {
        _autoCheckConnection();
      }
    });
  }

  Future<void> _loadSavedUrl() async {
    final prefs = await SharedPreferences.getInstance();
    final saved = prefs.getString('orbitus_web_url');
    if (saved != null && saved.trim().isNotEmpty) {
      _webUrl = saved.trim();
    }
  }

  Future<void> _saveUrl(String url) async {
    final clean = url.trim().endsWith('/')
        ? url.trim().substring(0, url.trim().length - 1)
        : url.trim();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('orbitus_web_url', clean);
    setState(() {
      _webUrl = clean;
    });
    _retryConnection();
  }

  Future<bool> _testConnection() async {
    try {
      final response = await http
          .get(Uri.parse(_webUrl))
          .timeout(const Duration(seconds: 6));
      return response.statusCode >= 200 && response.statusCode < 500;
    } catch (_) {
      try {
        final backup = await http
            .get(Uri.parse('https://1.1.1.1'))
            .timeout(const Duration(seconds: 4));
        return backup.statusCode < 500;
      } catch (_) {
        return false;
      }
    }
  }

  Future<void> _autoCheckConnection() async {
    final online = await _testConnection();
    if (online && mounted) {
      setState(() {
        _hasInternet = true;
      });
      _loadWebview();
    }
  }

  Future<void> _startApp() async {
    setState(() {
      _isChecking = true;
    });

    final online = await _testConnection();

    if (!mounted) return;

    setState(() {
      _hasInternet = online;
      _isChecking = false;
    });

    if (online) {
      _loadWebview();
    } else {
      setState(() {
        _isLoading = false;
      });
    }
  }

  Future<void> _loadWebview() async {
    try {
      if (!_isInitialized) {
        await _controller.initialize();
        _controller.loadingState.listen((state) {
          if (!mounted) return;
          setState(() {
            _isLoading = (state == LoadingState.loading);
          });
        });
        await _controller.setBackgroundColor(const Color(0xFF050505));
        await _controller.setPopupWindowPolicy(WebviewPopupWindowPolicy.sameWindow);
        _isInitialized = true;
      }

      setState(() {
        _isLoading = true;
      });

      await _controller.loadUrl(_webUrl);

      if (mounted) {
        setState(() {
          _hasInternet = true;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _hasInternet = false;
          _isLoading = false;
        });
      }
    }
  }

  Future<void> _retryConnection() async {
    if (_isChecking) return;

    setState(() {
      _isChecking = true;
    });

    final online = await _testConnection();

    if (!mounted) return;

    setState(() {
      _hasInternet = online;
      _isChecking = false;
    });

    if (online) {
      _loadWebview();
    }
  }

  void _showChangeUrlDialog() {
    final textController = TextEditingController(text: _webUrl);
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF10121A),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(14),
          side: const BorderSide(color: Color(0x33D4AF37)),
        ),
        title: const Text(
          'Change Website Address',
          style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Enter the web URL to load:',
              style: TextStyle(color: Colors.white60, fontSize: 13),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: textController,
              style: const TextStyle(color: Colors.white, fontSize: 14),
              decoration: InputDecoration(
                filled: true,
                fillColor: const Color(0xFF08090D),
                hintText: 'https://orbitus.onrender.com',
                hintStyle: const TextStyle(color: Colors.white24),
                contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                enabledBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(8),
                  borderSide: const BorderSide(color: Colors.white12),
                ),
                focusedBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(8),
                  borderSide: const BorderSide(color: Color(0xFFD4AF37)),
                ),
              ),
            ),
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              children: [
                _buildQuickChip(textController, 'Render Live', 'https://orbitus.onrender.com'),
                _buildQuickChip(textController, 'Local 3000', 'http://localhost:3000'),
              ],
            ),
          ],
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
              Navigator.pop(ctx);
              _saveUrl(textController.text);
            },
            child: const Text('Save & Open', style: TextStyle(fontWeight: FontWeight.bold)),
          ),
        ],
      ),
    );
  }

  Widget _buildQuickChip(TextEditingController controller, String label, String value) {
    return InkWell(
      borderRadius: BorderRadius.circular(6),
      onTap: () => controller.text = value,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
        decoration: BoxDecoration(
          color: const Color(0xFF161924),
          borderRadius: BorderRadius.circular(6),
          border: Border.all(color: Colors.white12),
        ),
        child: Text(label, style: const TextStyle(color: Colors.white70, fontSize: 12)),
      ),
    );
  }

  @override
  void dispose() {
    _autoReconnectTimer?.cancel();
    _orbitController.dispose();
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF050505),
      body: Stack(
        fit: StackFit.expand,
        children: [
          // 1. The Full Web Application (100% edge-to-edge, no extra UI)
          if (_isInitialized && _hasInternet)
            Webview(_controller),

          // 2. Loading progress bar
          if (_isLoading && _hasInternet)
            const Positioned(
              top: 0,
              left: 0,
              right: 0,
              child: LinearProgressIndicator(
                minHeight: 2.5,
                backgroundColor: Colors.transparent,
                color: Color(0xFFD4AF37),
              ),
            ),

          // 3. Simple, beautiful Orbit UI: "No Internet Connection"
          if (!_hasInternet)
            _buildOrbitNoInternetScreen(),
        ],
      ),
    );
  }

  Widget _buildOrbitNoInternetScreen() {
    return Container(
      color: const Color(0xFF050505),
      child: Center(
        child: Padding(
          padding: const EdgeInsets.all(32),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              // Orbit Graphic Animation
              AnimatedBuilder(
                animation: _orbitController,
                builder: (context, child) {
                  return CustomPaint(
                    size: const Size(140, 140),
                    painter: OrbitGraphicPainter(progress: _orbitController.value),
                  );
                },
              ),
              const SizedBox(height: 28),

              // Simple Status Badge
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 5),
                decoration: BoxDecoration(
                  color: const Color(0x22EF4444),
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: const Color(0x66EF4444)),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      width: 7,
                      height: 7,
                      decoration: const BoxDecoration(
                        color: Color(0xFFEF4444),
                        shape: BoxShape.circle,
                      ),
                    ),
                    const SizedBox(width: 8),
                    const Text(
                      'OFFLINE',
                      style: TextStyle(
                        color: Color(0xFFEF4444),
                        fontSize: 11,
                        fontWeight: FontWeight.bold,
                        letterSpacing: 1.5,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Title in simple language
              const Text(
                'No Internet Connection',
                textAlign: TextAlign.center,
                style: TextStyle(
                  color: Colors.white,
                  fontSize: 26,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 8),

              // Subtitle in simple language
              ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 420),
                child: const Text(
                  'Please check your Wi-Fi or network connection and try again.',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    color: Colors.white60,
                    fontSize: 14,
                    height: 1.4,
                  ),
                ),
              ),
              const SizedBox(height: 24),

              // Try Again Button
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  ElevatedButton.icon(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFFD4AF37),
                      foregroundColor: Colors.black,
                      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                    ),
                    onPressed: _isChecking ? null : _retryConnection,
                    icon: _isChecking
                        ? const SizedBox(
                            width: 16,
                            height: 16,
                            child: CircularProgressIndicator(strokeWidth: 2, color: Colors.black),
                          )
                        : const Icon(Icons.refresh_rounded, size: 18),
                    label: Text(
                      _isChecking ? 'Checking...' : 'Try Again',
                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                    ),
                  ),
                  const SizedBox(width: 10),
                  OutlinedButton.icon(
                    style: OutlinedButton.styleFrom(
                      foregroundColor: Colors.white70,
                      side: const BorderSide(color: Colors.white24),
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                    ),
                    onPressed: _showChangeUrlDialog,
                    icon: const Icon(Icons.link_rounded, size: 16),
                    label: const Text('Change URL'),
                  ),
                ],
              ),
              const SizedBox(height: 20),

              // Subtle helper note
              const Text(
                'Connecting automatically when back online...',
                style: TextStyle(color: Colors.white30, fontSize: 12),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Custom Cosmic Orbit Graphic for Orbitus
class OrbitGraphicPainter extends CustomPainter {
  final double progress;

  OrbitGraphicPainter({required this.progress});

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);

    // Orbit Track
    final orbitPaint = Paint()
      ..color = const Color(0x33D4AF37)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5;

    final outerRect = Rect.fromCenter(center: center, width: 130, height: 46);
    canvas.save();
    canvas.translate(center.dx, center.dy);
    canvas.rotate(-math.pi / 6);
    canvas.translate(-center.dx, -center.dy);
    canvas.drawOval(outerRect, orbitPaint);

    // Orbiting Satellite Beacon
    final angle = progress * 2 * math.pi;
    final satX = center.dx + 65 * math.cos(angle);
    final satY = center.dy + 23 * math.sin(angle);

    final satGlowPaint = Paint()
      ..color = const Color(0xFFD4AF37).withValues(alpha: 0.4)
      ..style = PaintingStyle.fill;
    canvas.drawCircle(Offset(satX, satY), 7, satGlowPaint);

    final satPaint = Paint()
      ..color = const Color(0xFFD4AF37)
      ..style = PaintingStyle.fill;
    canvas.drawCircle(Offset(satX, satY), 3.5, satPaint);

    canvas.restore();

    // Planet Core
    final glowPaint = Paint()
      ..shader = RadialGradient(
        colors: [
          const Color(0xFFD4AF37).withValues(alpha: 0.35),
          Colors.transparent,
        ],
      ).createShader(Rect.fromCircle(center: center, radius: 36));
    canvas.drawCircle(center, 36, glowPaint);

    final corePaint = Paint()
      ..shader = const RadialGradient(
        colors: [Color(0xFF1F2432), Color(0xFF090A0E)],
      ).createShader(Rect.fromCircle(center: center, radius: 22))
      ..style = PaintingStyle.fill;
    canvas.drawCircle(center, 22, corePaint);

    final coreBorderPaint = Paint()
      ..color = const Color(0xFFD4AF37)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.6;
    canvas.drawCircle(center, 22, coreBorderPaint);

    // Center Gold Dot
    final dotPaint = Paint()
      ..color = const Color(0xFFD4AF37)
      ..style = PaintingStyle.fill;
    canvas.drawCircle(center, 3.5, dotPaint);
  }

  @override
  bool shouldRepaint(covariant OrbitGraphicPainter oldDelegate) {
    return oldDelegate.progress != progress;
  }
}
