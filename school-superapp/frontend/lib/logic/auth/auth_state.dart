import 'package:flutter/foundation.dart';

class AuthState extends ChangeNotifier {
  String _role = 'student';

  String get role => _role;

  void chooseRole(String nextRole) {
    _role = nextRole;
    notifyListeners();
  }
}
