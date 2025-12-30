package com.example.neobank

import android.os.Bundle
import android.view.WindowManager
import io.flutter.embedding.android.FlutterActivity

class MainActivity : FlutterActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Allow screenshots temporarily for portfolio/demo purposes
        // Remove this in production for security
        allowScreenshots()
    }
    
    override fun onResume() {
        super.onResume()
        // Ensure screenshots remain allowed after resume
        allowScreenshots()
    }
    
    private fun allowScreenshots() {
        // Clear FLAG_SECURE to allow screenshots
        window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
    }
}
