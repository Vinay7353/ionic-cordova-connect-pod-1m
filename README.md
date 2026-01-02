# BlackBox - Ionic Angular Android App

This is an Ionic Angular blank project configured to run on Android devices.

## Prerequisites

⚠️ **Important**: This project requires **Node.js v20.19.0 or higher** (or v22.12.0+). Your current Node.js version may not be compatible.

### Required Software:
1. **Node.js** v20.19.0+ or v22.12.0+ ([Download here](https://nodejs.org/))
2. **Android Studio** with Android SDK installed
3. **Java Development Kit (JDK)** 17 or higher
4. **Ionic CLI** (already installed globally)

## Project Setup

### 1. Update Node.js (if needed)
If you're using Node.js v18 or lower, you need to upgrade:
```bash
# Check your current Node.js version
node --version

# If it's below v20.19, upgrade Node.js from https://nodejs.org/
```

### 2. Install Dependencies
```bash
cd BlackBox
npm install
```

### 3. Build the Project
```bash
npm run build
```

This creates the `www` directory that Capacitor needs.

### 4. Sync with Android
```bash
npm run cap:sync
```

Or use the combined command:
```bash
npm run android:build
```

## Running on Android Device

### Option 1: Using Android Studio (Recommended)
1. Build and sync the project:
   ```bash
   npm run android:build
   ```

2. Open Android Studio:
   ```bash
   npm run cap:open:android
   ```
   Or manually:
   ```bash
   npx cap open android
   ```

3. In Android Studio:
   - Connect your Android device via USB (with USB debugging enabled)
   - Click the "Run" button (green play icon) or press `Shift+F10`
   - Select your connected device from the device list

### Option 2: Using Command Line (ADB)
1. Build and sync:
   ```bash
   npm run android:build
   ```

2. Build the APK:
   ```bash
   cd android
   ./gradlew assembleDebug
   ```

3. Install on connected device:
   ```bash
   ./gradlew installDebug
   ```

## Development Workflow

### During Development:
1. Make changes to your Angular/Ionic code
2. Build the project:
   ```bash
   npm run build
   ```
3. Sync changes to Android:
   ```bash
   npm run cap:sync
   ```
4. In Android Studio, click "Run" again

### Live Reload (Optional):
For faster development, you can use:
```bash
npm run watch
```
Then sync changes manually when needed.

## Available Scripts

- `npm start` - Start development server (web browser)
- `npm run build` - Build for production
- `npm run watch` - Build and watch for changes
- `npm run cap:sync` - Sync web assets to native projects
- `npm run cap:copy` - Copy web assets to native projects
- `npm run cap:update` - Update Capacitor dependencies
- `npm run cap:open:android` - Open Android project in Android Studio
- `npm run android:build` - Build and sync to Android
- `npm run android:run` - Build, sync, and open Android Studio

## Project Structure

```
BlackBox/
├── android/          # Android native project
├── src/              # Angular/Ionic source code
│   ├── app/          # Main application code
│   │   └── home/     # Home page component
│   ├── assets/       # Static assets
│   └── theme/        # Theme variables
├── www/              # Built web assets (created after build)
├── capacitor.config.ts  # Capacitor configuration
└── package.json      # Dependencies and scripts
```

## Troubleshooting

### Node.js Version Error
If you see: "The Angular CLI requires a minimum Node.js version of v20.19"
- Upgrade Node.js to v20.19.0+ or v22.12.0+

### Android Studio Not Found
- Make sure Android Studio is installed
- Add Android SDK to your PATH if needed

### Build Errors
- Make sure all dependencies are installed: `npm install`
- Clear cache: `rm -rf node_modules package-lock.json && npm install`

### Sync Issues
- Make sure you've built the project first: `npm run build`
- Then sync: `npm run cap:sync`

## Next Steps

1. Update the app name and ID in `capacitor.config.ts`
2. Customize the home page in `src/app/home/`
3. Add more pages and features
4. Configure app icons and splash screens
5. Test on a physical Android device

## Resources

- [Ionic Documentation](https://ionicframework.com/docs)
- [Angular Documentation](https://angular.io/docs)
- [Capacitor Documentation](https://capacitorjs.com/docs)
- [Android Development Guide](https://developer.android.com/)


