class Constants {
  // API Configuration
  static const String apiBaseUrl = 'http://localhost:3000/api';
  static const String apiVersion = 'v1';
  
  // Storage Keys
  static const String authTokenKey = 'auth_token';
  static const String refreshTokenKey = 'refresh_token';
  static const String userIdKey = 'user_id';
  static const String biometricEnabledKey = 'biometric_enabled';
  
  // App Configuration
  static const String appName = 'NeoBank';
  static const String appVersion = '1.0.0';
  
  // Transaction Limits
  static const double upiDailyLimit = 100000.0;
  static const double neftDailyLimit = 1000000.0;
  static const double rtgsMinAmount = 200000.0;
  
  // Timeouts
  static const int otpExpiryMinutes = 10;
  static const int sessionTimeoutHours = 24;
}

