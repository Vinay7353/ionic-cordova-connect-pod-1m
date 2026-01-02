import { Component } from '@angular/core';
import {
  IOTileAdapter,
  BasicNotificationService,
  Platform
} from '@iotile/iotile-device';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage {
  adapter: IOTileAdapter | null = null;
  scanResults: any[] = [];
  isScanning: boolean = false;
  logs: string[] = [];

  constructor() {
    // Initialize adapter - Cordova BLE plugin provides window.ble directly
    // Wait for Cordova deviceready event
    if (typeof (window as any).cordova !== 'undefined') {
      // Cordova is available, wait for deviceready
      document.addEventListener('deviceready', () => {
        this.initializeAdapter();
      }, false);
    } else {
      // Running in browser or Capacitor, try to initialize after a delay
      setTimeout(() => {
        this.initializeAdapter();
      }, 1000);
    }
  }

  async initializeAdapter() {
    try {
      // Initialize the adapter with required dependencies
      const notificationService = new BasicNotificationService();
      const platform = Platform.Android; // Use Android platform

      // Create a config object matching production code (ble-prod.json)
      // Production config: { MOCK_BLE: false, STREAMING_BUFFER_SIZE: 196608, ARCH_BLE_COMPANY_ID: 960 }
      const config: any = {
        BLE: {
          MOCK_BLE: false,
          STREAMING_BUFFER_SIZE: 196608, // 192KB buffer size (matches production)
          ARCH_BLE_COMPANY_ID: 960 // Arch manufacturer ID for IOTile devices
        }
      };

      this.log_info('IOTileAdapter Config:');
      this.log_info(`  MOCK_BLE: ${config.BLE.MOCK_BLE}`);
      this.log_info(`  STREAMING_BUFFER_SIZE: ${config.BLE.STREAMING_BUFFER_SIZE}`);
      this.log_info(`  ARCH_BLE_COMPANY_ID: ${config.BLE.ARCH_BLE_COMPANY_ID}`);
      this.log_info(`  Platform: ${platform}`);
      this.log_info(`  NotificationService: ${notificationService ? 'initialized' : 'null'}`);

      // Cordova BLE plugin provides window.ble directly
      // Check if window.ble is available (from cordova-plugin-ble-central-iotile-fork)
      const windowBleAvailable = typeof (window as any).ble !== 'undefined';
      this.log_info('Using Cordova BLE plugin (cordova-plugin-ble-central-iotile-fork)');
      this.log_info('window.ble available: ' + windowBleAvailable);

      if (!windowBleAvailable) {
        this.log_info('WARNING: window.ble is not available yet. Waiting for Cordova to initialize...');
        // Wait a bit more for Cordova
        await new Promise(resolve => setTimeout(resolve, 1000));
        const retryCheck = typeof (window as any).ble !== 'undefined';
        if (!retryCheck) {
          this.log_info('ERROR: window.ble is still not available! Make sure Cordova plugin is installed.');
          throw new Error('window.ble is not available. Cordova BLE plugin may not be initialized.');
        }
        this.log_info('window.ble is now available after retry');
      }

      this.log_info('Attempting to initialize adapter...');
      this.adapter = new IOTileAdapter(config, notificationService, platform);

      // Check if adapter was created successfully
      if (this.adapter) {
        this.log_info('Adapter initialized successfully');
        this.log_info('Adapter state: ' + this.adapter.state);
        this.log_info('Adapter enabled: ' + (typeof this.adapter.enabled === 'function' ? 'function' : this.adapter.enabled));
        this.log_info('Adapter has scan method: ' + (typeof this.adapter.scan === 'function'));
      } else {
        this.log_info('Adapter initialization returned null');
      }
    } catch (error: any) {
      const errorMessage = error?.message || String(error);
      const errorStack = error?.stack || '';
      this.log_info('Error initializing adapter: ' + errorMessage);
      if (errorStack) {
        this.log_info('Stack trace: ' + errorStack.substring(0, 200));
      }
      console.error('Adapter initialization error:', error);
    }
  }

  async scanNearbyDevices() {
    if (!this.adapter) {
      this.log_info('Adapter not initialized. Please wait...');
      await this.initializeAdapter();
      if (!this.adapter) {
        this.log_info('Failed to initialize adapter');
        return;
      }
    }

    this.isScanning = true;
    this.log_info('Starting scan...');
    this.scanResults = []; // Clear previous results

    try {
      const scanTime = 10; // Scan for 10 seconds (increased to catch more devices)
      this.log_info(`Scanning for ${scanTime} seconds...`);
      const adverts = await this.adapter.scan(scanTime);

      // Log summary
      this.log_info(`=== SCAN COMPLETE ===`);
      this.log_info(`Found ${adverts.length} IOTile devices in range`);

      if (adverts.length > 0) {
        this.log_info(`IOTile Devices Found:`);
        adverts.forEach((device, index) => {
          const deviceId = device.deviceID || 'Unknown';
          const rssi = device.rssi || 'N/A';
          const slug = device.slug || 'N/A';
          this.log_info(`  ${index + 1}. Device ID: ${deviceId}, Slug: ${slug}, RSSI: ${rssi}`);
        });
      } else {
        this.log_info(`No IOTile devices found.`);
      }

      this.scanResults = adverts;

      // Also log the raw scan results from the adapter
      if (this.adapter.lastScanResults) {
        this.log_info(`Adapter processed ${this.adapter.lastScanResults.length} total devices, ${adverts.length} were IOTile devices`);
      } else {
        this.log_info('Note: No devices were processed by IOTileAdapter. This could mean:');
        this.log_info('  1. No IOTile devices are advertising nearby');
        this.log_info('  2. IOTile devices are out of range');
        this.log_info('  3. IOTile devices use a different advertisement format');
        this.log_info('  4. Scan time may need to be increased further');
      }
    } catch (error: any) {
      const errorMsg = error?.message || String(error);
      const errorStack = error?.stack || '';
      this.log_info('Scan error: ' + errorMsg);
      if (errorStack) {
        this.log_info('Error stack: ' + errorStack.substring(0, 300));
      }
      this.log_info('Full error: ' + JSON.stringify(error, Object.getOwnPropertyNames(error)));
      console.error('Scan error:', error);
    } finally {
      this.isScanning = false;
    }
  }

  log_info(message: string, data?: any) {
    const logEntry = data
      ? `${message} - ${JSON.stringify(data, null, 2)}`
      : message;
    this.logs.push(`[${new Date().toLocaleTimeString()}] ${logEntry}`);
    console.log(logEntry);
    // Keep only last 50 log entries
    if (this.logs.length > 50) {
      this.logs.shift();
    }
  }

  clearLogs() {
    this.logs = [];
  }

  formatDevice(device: any): string {
    try {
      return JSON.stringify(device, null, 2);
    } catch (e) {
      return String(device);
    }
  }
}
