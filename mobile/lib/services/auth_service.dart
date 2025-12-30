import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../utils/constants.dart';
import 'api_service.dart';

class AuthService extends ChangeNotifier {
  final FlutterSecureStorage _storage = const FlutterSecureStorage();
  final ApiService _apiService = ApiService();
  
  String? _token;
  Map<String, dynamic>? _user;
  bool _isAuthenticated = false;

  // Make these accessible for demo mode
  String? get token => _token;
  Map<String, dynamic>? get user => _user;
  bool get isAuthenticated => _isAuthenticated;
  
  // Allow setting user for demo mode
  void setDemoUser(Map<String, dynamic>? value) {
    _user = value;
    notifyListeners();
  }
  
  void setDemoToken(String? value) {
    _token = value;
    notifyListeners();
  }
  
  void setDemoAuthenticated(bool value) {
    _isAuthenticated = value;
    notifyListeners();
  }

  AuthService() {
    _loadAuthState();
  }

  Future<void> _loadAuthState() async {
    _token = await _storage.read(key: Constants.authTokenKey);
    final userJson = await _storage.read(key: 'user_data');
    if (userJson != null) {
      try {
        // Parse JSON if needed, for now use empty map
        _user = <String, dynamic>{};
      } catch (e) {
        _user = <String, dynamic>{};
      }
    }
    _isAuthenticated = _token != null;
    notifyListeners();
  }

  Future<Map<String, dynamic>> login(String email, String password, {String? deviceId}) async {
    try {
      final response = await _apiService.post('/auth/login', data: {
        'email': email,
        'password': password,
        'deviceId': deviceId,
      });

      if (response.statusCode == 200) {
        final data = response.data['data'];
        _token = data['token'];
        _user = data['user'];
        _isAuthenticated = true;

        await _storage.write(key: Constants.authTokenKey, value: _token!);
        await _storage.write(key: Constants.refreshTokenKey, value: data['refreshToken']);
        await _storage.write(key: Constants.userIdKey, value: _user!['id']);
        await _storage.write(key: 'user_data', value: data['user'].toString());

        notifyListeners();
        return {'success': true, 'data': data};
      }
      return {'success': false, 'message': response.data['message']};
    } catch (e) {
      return {'success': false, 'message': 'Login failed: ${e.toString()}'};
    }
  }

  Future<Map<String, dynamic>> register(Map<String, dynamic> userData) async {
    try {
      final response = await _apiService.post('/auth/register', data: userData);
      
      if (response.statusCode == 201) {
        return {'success': true, 'data': response.data['data']};
      }
      return {'success': false, 'message': response.data['message']};
    } catch (e) {
      return {'success': false, 'message': 'Registration failed: ${e.toString()}'};
    }
  }

  Future<void> logout() async {
    try {
      await _apiService.post('/auth/logout');
    } catch (e) {
      // Ignore errors on logout
    } finally {
      _token = null;
      _user = null;
      _isAuthenticated = false;
      await _storage.deleteAll();
      notifyListeners();
    }
  }

  Future<bool> verifyOTP(String userId, String otp, String purpose) async {
    try {
      final response = await _apiService.post('/auth/verify-otp', data: {
        'userId': userId,
        'otp': otp,
        'purpose': purpose,
      });
      return response.data['success'] == true;
    } catch (e) {
      return false;
    }
  }
}

