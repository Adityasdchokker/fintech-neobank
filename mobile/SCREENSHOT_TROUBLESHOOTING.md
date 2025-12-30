# Screenshot Troubleshooting

## If Screenshots Still Not Working

### Step 1: Full Rebuild (Required)
The MainActivity change requires a **full rebuild**, not just hot reload:

```bash
cd mobile
flutter clean
flutter run
```

**Important**: Stop the app completely and rebuild from scratch.

### Step 2: Check Device Settings
Some devices have screenshot restrictions:
- **Samsung**: Check if "Screen recorder" or screenshot is blocked in device settings
- **Xiaomi/MIUI**: Check "Second space" or "App lock" settings
- **Corporate devices**: May have MDM policies blocking screenshots

### Step 3: Try Alternative Methods
If device-level blocking:
1. Use **Android Studio's built-in screenshot tool** (Device Manager)
2. Use **ADB screenshot command**:
   ```bash
   adb shell screencap -p /sdcard/screenshot.png
   adb pull /sdcard/screenshot.png
   ```
3. Use **emulator** instead of physical device

### Step 4: Verify MainActivity
Check that `MainActivity.kt` has:
```kotlin
window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
```

### Step 5: Check for Plugin Conflicts
Some plugins might set FLAG_SECURE. Check:
- `flutter_secure_storage` - shouldn't block screenshots
- `local_auth` - shouldn't block screenshots
- Any banking/security plugins

### Step 6: Force Stop and Rebuild
```bash
# Force stop app
adb shell am force-stop com.example.neobank

# Clean and rebuild
cd mobile
flutter clean
flutter pub get
flutter run
```

## Alternative: Use Emulator
Emulators usually don't have screenshot restrictions:
```bash
flutter emulators --launch <emulator_name>
flutter run
```

## Still Not Working?
The code is correct. The issue might be:
1. Device-level security policy
2. App not fully rebuilt
3. Cached build artifacts

Try using an emulator or ADB screenshot command.

