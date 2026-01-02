# Windows Setup Guide - BlackBox IOTile Scanner

Complete step-by-step guide to set up and run the BlackBox IOTile Scanner application on a Windows machine.

---

## 📋 Prerequisites Checklist

Before starting, ensure you have:
- ✅ Windows 10/11 (64-bit)
- ✅ Administrator privileges
- ✅ At least 8GB RAM (16GB recommended)
- ✅ 20GB free disk space
- ✅ Internet connection

---

## 1. Install Node.js and npm

### Step 1.1: Download Node.js
1. Visit: https://nodejs.org/
2. Download **Node.js LTS version 20.19.3 or 22.17.0** (or latest LTS)
   - ⚠️ **Important:** Angular 20 requires Node.js v20.19+ or v22.12+
   - Download the **Windows Installer (.msi)** for 64-bit

### Step 1.2: Install Node.js
1. Run the downloaded `.msi` installer
2. Follow the installation wizard:
   - ✅ Check "Automatically install the necessary tools"
   - ✅ Accept license agreement
   - ✅ Use default installation path: `C:\Program Files\nodejs\`
3. Click "Install" and wait for completion

### Step 1.3: Verify Installation
Open **Command Prompt** or **PowerShell** (as Administrator) and run:
```bash
node --version
npm --version
```

**Expected Output:**
```
v20.19.3 (or v22.17.0)
10.9.2 (or similar)
```

### Step 1.4: Install nvm-windows (Optional but Recommended)
For managing multiple Node.js versions:

1. Download from: https://github.com/coreybutler/nvm-windows/releases
2. Download `nvm-setup.exe`
3. Run installer and follow prompts
4. Restart Command Prompt/PowerShell

**Usage:**
```bash
nvm install 22.17.0
nvm use 22.17.0
nvm list
```

---

## 2. Install Java Development Kit (JDK)

### Step 2.1: Download JDK 17
1. Visit: https://adoptium.net/ (or Oracle JDK)
2. Download **JDK 17 (LTS)** for Windows x64
   - Choose: **OpenJDK 17 (LTS)**
   - Format: **.msi installer** (recommended) or .zip

### Step 2.2: Install JDK
1. Run the `.msi` installer
2. Follow installation wizard:
   - ✅ Accept license
   - ✅ Use default path: `C:\Program Files\Eclipse Adoptium\jdk-17.x.x-hotspot\`
   - ✅ Check "Set JAVA_HOME variable"
   - ✅ Check "Add to PATH"
3. Click "Install"

### Step 2.3: Verify Installation
Open **new** Command Prompt/PowerShell and run:
```bash
java -version
javac -version
echo %JAVA_HOME%
```

**Expected Output:**
```
openjdk version "17.0.x" 2024-xx-xx
javac 17.0.x
C:\Program Files\Eclipse Adoptium\jdk-17.x.x-hotspot
```

### Step 2.4: Set JAVA_HOME (If Not Set Automatically)
1. Open **System Properties**:
   - Press `Win + R`, type `sysdm.cpl`, press Enter
   - Or: Right-click "This PC" → Properties → Advanced system settings

2. Click **"Environment Variables"**

3. Under **"System variables"**:
   - Click **"New"** (if JAVA_HOME doesn't exist)
   - Variable name: `JAVA_HOME`
   - Variable value: `C:\Program Files\Eclipse Adoptium\jdk-17.x.x-hotspot` (your JDK path)
   - Click **"OK"**

4. Edit **"Path"** variable:
   - Select "Path" → Click **"Edit"**
   - Click **"New"** and add: `%JAVA_HOME%\bin`
   - Click **"OK"** on all dialogs

5. **Restart Command Prompt/PowerShell** for changes to take effect

---

## 3. Install Android Studio and Android SDK

### Step 3.1: Download Android Studio
1. Visit: https://developer.android.com/studio
2. Download **Android Studio** (latest version)
   - File size: ~1GB
   - Download the `.exe` installer

### Step 3.2: Install Android Studio
1. Run the installer
2. Follow the setup wizard:
   - ✅ Check "Android SDK"
   - ✅ Check "Android SDK Platform"
   - ✅ Check "Android Virtual Device" (optional, for emulator)
   - ✅ Check "Performance (Intel HAXM)" (if Intel CPU)
3. Choose installation location (default is fine)
4. Click "Next" and "Install"
5. Wait for installation (may take 10-20 minutes)

### Step 3.3: First Launch Setup
1. Launch Android Studio
2. Choose "Standard" installation
3. Accept license agreements
4. Wait for SDK components to download
5. Click "Finish"

### Step 3.4: Install Required SDK Components
1. In Android Studio, go to: **Tools → SDK Manager**
2. In **"SDK Platforms"** tab:
   - ✅ Check **Android 14.0 (API 34)** or **Android 15.0 (API 35)**
   - ✅ Check "Show Package Details"
   - ✅ Expand and check:
     - Android SDK Platform 35
     - Google APIs Intel x86 Atom_64 System Image (for emulator)
     - Sources for Android 35

3. In **"SDK Tools"** tab:
   - ✅ Check "Android SDK Build-Tools"
   - ✅ Check "Android SDK Command-line Tools"
   - ✅ Check "Android SDK Platform-Tools"
   - ✅ Check "Android Emulator"
   - ✅ Check "Intel x86 Emulator Accelerator (HAXM installer)" (if Intel CPU)

4. Click **"Apply"** and wait for installation

### Step 3.5: Set ANDROID_HOME Environment Variable
1. Open **System Properties** → **Environment Variables**

2. Under **"System variables"**:
   - Click **"New"**
   - Variable name: `ANDROID_HOME`
   - Variable value: `C:\Users\<YourUsername>\AppData\Local\Android\Sdk`
     - Or: `C:\Android\Sdk` (if custom location)
   - Click **"OK"**

3. Edit **"Path"** variable:
   - Add these paths (if not present):
     - `%ANDROID_HOME%\platform-tools`
     - `%ANDROID_HOME%\tools`
     - `%ANDROID_HOME%\tools\bin`
     - `%ANDROID_HOME%\emulator` (optional)

4. **Restart Command Prompt/PowerShell**

### Step 3.6: Verify Android SDK Installation
Open **new** Command Prompt/PowerShell:
```bash
echo %ANDROID_HOME%
adb version
```

**Expected Output:**
```
C:\Users\<YourUsername>\AppData\Local\Android\Sdk
Android Debug Bridge version 1.0.xx
```

---

## 4. Install Git (If Not Already Installed)

### Step 4.1: Download Git
1. Visit: https://git-scm.com/download/win
2. Download **Git for Windows**

### Step 4.2: Install Git
1. Run the installer
2. Use default options (recommended)
3. Choose default editor (Notepad++ or VS Code if installed)
4. Choose "Git from the command line and also from 3rd-party software"
5. Click "Install"

### Step 4.3: Verify Installation
```bash
git --version
```

**Expected Output:**
```
git version 2.xx.x.windows.x
```

---

## 5. Clone and Setup Project

### Step 5.1: Clone Repository
Open **Command Prompt** or **PowerShell** in your desired directory:
```bash
cd C:\Projects  # or your preferred location
git clone <repository-url> BlackBox
cd BlackBox\BlackBox
```

### Step 5.2: Install Project Dependencies
```bash
npm install
```

**Note:** This may take 5-10 minutes. If you encounter errors:
- Ensure Node.js version is correct (v20.19+ or v22.17+)
- Try: `npm install --legacy-peer-deps`
- If certificate errors: `npm config set strict-ssl false` (not recommended for production)

### Step 5.3: Verify Installation
```bash
npm list --depth=0
```

You should see packages like:
- `@angular/core`
- `@ionic/angular`
- `@iotile/iotile-device`
- `cordova-plugin-ble-central-iotile-fork`

---

## 6. Configure Android Build

### Step 6.1: Verify Gradle Wrapper
The project uses Gradle 8.5. Verify in:
- `android/gradle/wrapper/gradle-wrapper.properties`

Should contain:
```properties
distributionUrl=https\://services.gradle.org/distributions/gradle-8.5-all.zip
```

### Step 6.2: Build Project
```bash
npm run build
```

**Expected Output:**
```
✔ Browser application bundle generation complete.
Build at: ... - Hash: ... - Time: ...
```

### Step 6.3: Sync Capacitor
```bash
npx cap sync android
```

**Expected Output:**
```
✔ Copying web assets...
[info] Found 1 Cordova plugin for android:
       cordova-plugin-ble-central-iotile-fork@1.2.3-rc.1
✔ Sync finished
```

---

## 7. Connect Android Device

### Step 7.1: Enable Developer Options
On your Android device:
1. Go to **Settings → About phone**
2. Tap **"Build number"** 7 times
3. You'll see: "You are now a developer!"

### Step 7.2: Enable USB Debugging
1. Go to **Settings → System → Developer options**
2. Enable **"USB debugging"**
3. Enable **"Stay awake"** (optional, for convenience)

### Step 7.3: Connect Device
1. Connect device to PC via USB cable
2. On device, when prompted, tap **"Allow USB debugging"**
3. Check **"Always allow from this computer"** (optional)

### Step 7.4: Verify Device Connection
```bash
adb devices
```

**Expected Output:**
```
List of devices attached
ZD222FMPV8    device
```

If device shows as "unauthorized":
- Unplug and replug USB cable
- Accept the USB debugging prompt on device
- Run `adb devices` again

---

## 8. Build and Install App

### Step 8.1: Build Android APK
```bash
cd android
gradlew.bat assembleDebug
```

**Note:** First build may take 5-10 minutes (downloads dependencies)

### Step 8.2: Install on Device
```bash
gradlew.bat installDebug
```

**Or use ADB directly:**
```bash
adb install -r android\app\build\outputs\apk\debug\app-debug.apk
```

### Step 8.3: Launch App
```bash
adb shell am start -n io.ionic.starter/.MainActivity
```

**Or manually:** Open the app on your device

---

## 9. Troubleshooting Common Issues

### Issue 1: "Node.js version not compatible"
**Error:**
```
The Angular CLI requires a minimum Node.js version of v20.19 or v22.12
```

**Solution:**
```bash
# Using nvm-windows
nvm install 22.17.0
nvm use 22.17.0

# Or download and install from nodejs.org
```

### Issue 2: "JAVA_HOME not set"
**Error:**
```
JAVA_HOME is not set and no 'java' command could be found
```

**Solution:**
1. Verify JDK installation: `java -version`
2. Set JAVA_HOME (see Step 2.4)
3. Restart Command Prompt

### Issue 3: "ANDROID_HOME not set"
**Error:**
```
ANDROID_HOME environment variable is not set
```

**Solution:**
1. Find SDK location (usually: `C:\Users\<Username>\AppData\Local\Android\Sdk`)
2. Set ANDROID_HOME (see Step 3.5)
3. Add to PATH
4. Restart Command Prompt

### Issue 4: "Gradle build failed"
**Error:**
```
Execution failed for task ':app:compileDebugJavaWithJavac'
```

**Solution:**
- Ensure JDK 17 is installed and JAVA_HOME points to it
- Check `android/build.gradle` has Java 17 configuration
- Clean build: `gradlew.bat clean`

### Issue 5: "Device not found"
**Error:**
```
adb devices
(empty list)
```

**Solution:**
1. Check USB cable connection
2. Enable USB debugging on device
3. Install USB drivers (if needed):
   - Samsung: Samsung USB Driver
   - Google: Google USB Driver (from Android Studio SDK Manager)
   - Generic: Universal ADB Driver
4. Try different USB port
5. Restart ADB: `adb kill-server` then `adb start-server`

### Issue 6: "npm install fails"
**Error:**
```
npm ERR! code ERESOLVE
npm ERR! ERESOLVE unable to resolve dependency tree
```

**Solution:**
```bash
npm install --legacy-peer-deps
```

### Issue 7: "Certificate errors"
**Error:**
```
Error: self-signed certificate in certificate chain
```

**Solution (Development only):**
```bash
npm config set strict-ssl false
```

**Or set environment variable:**
```bash
set NODE_TLS_REJECT_UNAUTHORIZED=0
```

### Issue 8: "Permission denied" errors
**Error:**
```
EPERM: operation not permitted
```

**Solution:**
- Run Command Prompt/PowerShell as **Administrator**
- Check file/folder permissions
- Close any programs using the files

### Issue 9: "Gradle daemon issues"
**Error:**
```
Could not create service of type FileAccessTimeJournal
```

**Solution:**
```bash
cd android
gradlew.bat --stop
gradlew.bat clean
gradlew.bat build
```

### Issue 10: "Bluetooth permissions"
**Error:**
```
Bluetooth not working or permission denied
```

**Solution:**
1. Check `android/app/src/main/AndroidManifest.xml` has:
   ```xml
   <uses-permission android:name="android.permission.BLUETOOTH" />
   <uses-permission android:name="android.permission.BLUETOOTH_ADMIN" />
   <uses-permission android:name="android.permission.BLUETOOTH_SCAN" />
   <uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
   <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
   ```

2. On device: Settings → Apps → BlackBox → Permissions
   - Enable: Location, Bluetooth

---

## 10. Quick Reference Commands

### Development Workflow
```bash
# Navigate to project
cd C:\Projects\BlackBox\BlackBox

# Install dependencies
npm install

# Build web assets
npm run build

# Sync Capacitor
npx cap sync android

# Build and install on device
cd android
gradlew.bat installDebug

# Launch app
adb shell am start -n io.ionic.starter/.MainActivity

# View logs
adb logcat | findstr "IOTile\|Capacitor\|Bluetooth"
```

### Useful Commands
```bash
# Check Node.js version
node --version

# Check Java version
java -version

# Check Android SDK
echo %ANDROID_HOME%

# List connected devices
adb devices

# View device logs
adb logcat

# Uninstall app
adb uninstall io.ionic.starter

# Clear app data
adb shell pm clear io.ionic.starter
```

---

## 11. Version Requirements Summary

| Component | Required Version | Recommended Version |
|-----------|----------------|---------------------|
| **Node.js** | v20.19+ or v22.12+ | v22.17.0 (LTS) |
| **npm** | 10.x+ | 10.9.2+ |
| **Java (JDK)** | 17 | OpenJDK 17 (LTS) |
| **Android SDK** | API 34+ | API 35 |
| **Gradle** | 8.5 | 8.5 |
| **Git** | 2.x+ | Latest |

---

## 12. Environment Variables Checklist

Verify these are set (use `echo %VARIABLE_NAME%`):

- ✅ `JAVA_HOME` → `C:\Program Files\Eclipse Adoptium\jdk-17.x.x-hotspot`
- ✅ `ANDROID_HOME` → `C:\Users\<Username>\AppData\Local\Android\Sdk`
- ✅ `Path` contains:
  - `%JAVA_HOME%\bin`
  - `%ANDROID_HOME%\platform-tools`
  - `%ANDROID_HOME%\tools`
  - `C:\Program Files\nodejs\`

---

## 13. Verification Steps

Run these commands to verify everything is set up correctly:

```bash
# 1. Node.js and npm
node --version    # Should show v20.19+ or v22.17+
npm --version     # Should show 10.x+

# 2. Java
java -version     # Should show openjdk 17
javac -version    # Should show javac 17
echo %JAVA_HOME%  # Should show JDK path

# 3. Android SDK
echo %ANDROID_HOME%  # Should show SDK path
adb version          # Should show ADB version

# 4. Git
git --version     # Should show git version

# 5. Project
cd C:\Projects\BlackBox\BlackBox
npm list --depth=0  # Should list all packages

# 6. Device
adb devices       # Should show your device
```

---

## 14. Next Steps

Once setup is complete:

1. ✅ Run the app on your device
2. ✅ Test BLE scanning
3. ✅ Verify IOTile devices are detected
4. ✅ Check logs for any errors

For development:
- Use `npm run build` to rebuild after code changes
- Use `npx cap sync android` to sync changes
- Use `gradlew.bat installDebug` to reinstall

---

## 15. Additional Resources

- **Node.js:** https://nodejs.org/
- **Android Studio:** https://developer.android.com/studio
- **Ionic Documentation:** https://ionicframework.com/docs
- **Capacitor Documentation:** https://capacitorjs.com/docs
- **IOTile Documentation:** Check project README

---

## Support

If you encounter issues not covered here:
1. Check the troubleshooting section
2. Review error messages carefully
3. Verify all versions match requirements
4. Check project README for additional information

---

**Last Updated:** January 2026
**Tested On:** Windows 10/11, Node.js 22.17.0, JDK 17, Android SDK 35

