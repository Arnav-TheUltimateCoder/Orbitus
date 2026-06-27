import 'dart:convert';
import 'package:http/http.dart' as http;
import '../../core/constants/api_constants.dart';

class SchoolRepository {
  Future<Map<String, dynamic>> fetchDashboard(String role, String id) async {
    final uri = Uri.parse('${ApiConstants.baseUrl}/$role/$id/dashboard');
    final response = await http.get(uri);

    if (response.statusCode != 200) {
      throw Exception('Dashboard request failed');
    }

    return jsonDecode(response.body) as Map<String, dynamic>;
  }
}
