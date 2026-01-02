# Production Code Analysis: non_KLA_BlackBox

## Key Findings

### 1. **Package Dependencies**

#### Critical BLE Package:
- **`cordova-plugin-ble-central-iotile-fork: ^1.2.3-rc.1`** - This is the KEY difference!
  - This is a **forked Cordova BLE plugin** specifically for IOTile devices
  - Provides the `window.ble` interface that IOTileAdapter expects
  - **NOT** using Capacitor BLE plugin

#### IOTile Packages (Same versions as current):
- `@iotile/iotile-common: 0.1.0`
- `@iotile/iotile-device: 0.2.2`
- `@iotile/iotile-cloud: 0.2.1`

#### Framework:
- **Ionic 1.x** (AngularJS 1.5.11) - Much older framework
- **Cordova** (not Capacitor)
- Uses AngularJS dependency injection

### 2. **IOTileAdapter Initialization**

**Location:** `app/main/main.ts` (lines 44-51)

```typescript
angular
    .module("iotile.device", ["app.config", "ngCordova"])
    .service("IOTileAdapter", [
        "Config",
        "notificationService",
        "platform",
        IOTileAdapter as any
    ])
```

**Key Points:**
- Uses AngularJS service injection
- Injected dependencies: `Config`, `notificationService`, `platform`
- `Config` comes from `app/main/constants/config-const.js`
- `Config.BLE` contains the BLE configuration

### 3. **BLE Configuration**

**Location:** `app/main/constants/ble-prod.json`
```json
{
  "MOCK_BLE": false,
  "STREAMING_BUFFER_SIZE": 196608,
  "ARCH_BLE_COMPANY_ID": 960
}
```

**Config Structure:** `app/main/constants/config-const.js`
```javascript
angular.module('app.config', [])
.constant('Config', {
  ENV: envConfig,
  BUILD: {
    VERSION: IOTILE_VERSION_AND_BUILD
  },
  BLE: bleConfig,  // Loaded from ble-prod.json
  FS: fsConfig
});
```

### 4. **Platform Detection**

**Location:** `app/main/main.route.ts` (lines 12-31)

```typescript
function getPlatform(): Platform {
    const device = window.device;  // Cordova device plugin
    let platform: Platform;

    if (device) {
        const lowerPlatform = device.platform.toLowerCase();
        if (lowerPlatform === "ios") {
            platform = Platform.IOS;
        } else if (lowerPlatform === "android") {
            platform = Platform.Android;
        } else {
            platform = Platform.Web;
        }
    } else {
        platform = Platform.Web;
    }
    return platform;
}
```

### 5. **Scanning Implementation**

**Location:** `app/main/controllers/home-ctrl.ts` (lines 217-263)

```typescript
public async scan(scanTime?: number) {
    // ...
    const adverts = await this.adapter.scan(scanTime || 4.0);
    this.log_info("Found " + adverts.length + " devices in range", adverts);
    this.buildDeviceMap(adverts);
}
```

**Key Differences:**
- Uses `this.adapter.scan(scanTime)` directly
- Default scan time: **4 seconds** (not 10)
- No special error handling for empty error objects
- Works with `cordova-plugin-ble-central-iotile-fork`

### 6. **No Certificates or Encryption Keys Found**

**Search Results:**
- No certificate files (.pem, .crt, .cer)
- No encryption key files
- No authentication tokens in config
- No special security configurations

**Conclusion:** IOTile device scanning does **NOT** require:
- Certificates
- Encryption keys
- Authentication tokens
- Special security credentials

### 7. **Critical Difference: BLE Plugin**

**Production Code Uses:**
- `cordova-plugin-ble-central-iotile-fork` - Native Cordova plugin
- Provides `window.ble` interface directly
- No bridge/adapter layer needed

**Current Code Uses:**
- `@capacitor-community/bluetooth-le` - Capacitor plugin
- Requires `CapacitorBLEBridge` to create `window.ble` interface
- Additional abstraction layer

### 8. **Why Production Code Works**

1. **Native Cordova Plugin:** The forked BLE plugin is specifically designed for IOTile devices
2. **Direct Integration:** No bridge layer - direct `window.ble` interface
3. **Proven Compatibility:** Plugin has been tested with IOTileAdapter
4. **Advertisement Format:** Plugin likely formats advertisements correctly for IOTile devices

### 9. **Recommendations**

#### Option 1: Use Cordova Plugin (Recommended)
- Install `cordova-plugin-ble-central-iotile-fork` in Capacitor project
- Remove `CapacitorBLEBridge` service
- Let plugin provide `window.ble` directly

#### Option 2: Fix Capacitor Bridge
- Debug why IOTileAdapter throws empty error
- Ensure advertisement format matches exactly
- Check callback timing and device array format

#### Option 3: Hybrid Approach
- Keep Capacitor for other features
- Use Cordova plugin only for BLE
- Capacitor supports Cordova plugins

### 10. **Missing Configuration**

**No special configuration needed for:**
- Device filtering
- Encryption
- Authentication
- Certificates
- API keys

**Only required:**
- BLE permissions (already added)
- Correct BLE plugin
- Proper Config.BLE structure
- Platform detection

## Summary

The production code works because:
1. ✅ Uses **native Cordova BLE plugin** (`cordova-plugin-ble-central-iotile-fork`)
2. ✅ **No certificates or encryption keys** required
3. ✅ Simple configuration: `MOCK_BLE: false`, `STREAMING_BUFFER_SIZE: 196608`, `ARCH_BLE_COMPANY_ID: 960`
4. ✅ Direct `window.ble` interface - no bridge needed
5. ✅ Same IOTile packages (0.2.2)

The current implementation fails because:
1. ❌ Using Capacitor BLE plugin instead of Cordova
2. ❌ Bridge layer may not format advertisements correctly
3. ❌ IOTileAdapter throws empty error when processing devices

**Solution:** Install `cordova-plugin-ble-central-iotile-fork` to match production setup.

