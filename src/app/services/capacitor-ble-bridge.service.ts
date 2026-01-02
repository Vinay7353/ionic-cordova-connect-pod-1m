import { Injectable } from '@angular/core';
import { BluetoothLe } from '@capacitor-community/bluetooth-le';
import type { ScanResultInternal } from '@capacitor-community/bluetooth-le';

/**
 * Bridge service that adapts Capacitor BLE plugin to Cordova-style interface
 * expected by IOTileAdapter
 */
@Injectable({
  providedIn: 'root'
})
export class CapacitorBLEBridge {
  private scanCallbacks: {
    success?: (devices: any[]) => void;
    failure?: (error: any) => void;
  } = {};
  private discoveredDevices: Map<string, any> = new Map();
  private scanListener: any = null;

  private bridgeInitialized: Promise<void>;
  private bridgeReady: boolean = false;

  constructor() {
    this.bridgeInitialized = this.initializeBridge();
  }

  async waitForBridge(): Promise<void> {
    await this.bridgeInitialized;
  }

  isReady(): boolean {
    return this.bridgeReady;
  }

  private async initializeBridge() {
    try {
      // Initialize BLE
      await BluetoothLe.initialize();
      this.log_info('BluetoothLe initialized');

      // Create window.ble object with Cordova-style interface
      (window as any).ble = {
        isEnabled: (success: (enabled: boolean) => void, failure: (error: any) => void) => {
          BluetoothLe.isEnabled()
            .then(result => {
              success(result.value);
            })
            .catch((error: any) => {
              failure(error);
            });
        },

        startScan: (services: string[], success: (devices: any[]) => void, failure: (error: any) => void) => {
          this.scanCallbacks = { success, failure };
          this.discoveredDevices.clear();

          // The Cordova BLE plugin calls success callback with devices as they're found
          // IOTileAdapter expects devices to be passed immediately during scanning
          // So we'll call success callback for each device as it's discovered

          // Start listening for scan results first
          BluetoothLe.addListener('onScanResult', (result: ScanResultInternal) => {
            this.handleScanResult(result);
          }).then((listener) => {
            this.scanListener = listener;

            // Log scan configuration
            const scanConfig = {
              services: services && services.length > 0 ? services : [],
              allowDuplicates: false
            };
            this.log_info(`BLE scan configuration: ${JSON.stringify(scanConfig)}`);
            this.log_info(`Scanning for ALL devices (no service filters)`);
            this.log_info(`Calling success callback for each device as discovered (Cordova plugin behavior)`);

            // Then start BLE scan (results come through the listener)
            // Note: Empty services array means scan for ALL devices
            return BluetoothLe.requestLEScan(scanConfig);
          }).then(() => {
            this.log_info('BLE scan started - listening for real devices');
          }).catch((error: any) => {
            this.log_info('BLE scan error: ' + JSON.stringify(error));
            if (failure) {
              failure(error);
            }
          });
        },

        stopScan: (success: () => void, failure: (error: any) => void) => {
          // Remove scan listener
          if (this.scanListener) {
            this.scanListener.remove();
            this.scanListener = null;
          }

          BluetoothLe.stopLEScan()
            .then(() => {
              // Format all discovered devices and pass them to the success callback
              // This matches the Cordova BLE plugin behavior
              const devices = Array.from(this.discoveredDevices.values()).map(device => {
                return this.formatDeviceForCordovaFromStored(device);
              }).filter(device => device !== null);

              this.log_info(`Scan stopped. Found ${devices.length} raw devices, formatting for IOTileAdapter...`);

              // Debug: Log what we're passing to the adapter
              devices.forEach((device, index) => {
                if (device) {
                  this.log_info(`Device ${index + 1}: ${device.id}`);
                  this.log_info(`  Name: ${device.name}, RSSI: ${device.rssi}`);
                  this.log_info(`  Advertisement keys: ${Object.keys(device.advertisement || {}).join(', ')}`);
                  if (device.advertisement?.kCBAdvDataManufacturerData) {
                    const mfgKeys = Object.keys(device.advertisement.kCBAdvDataManufacturerData);
                    this.log_info(`  Manufacturer IDs in adv: ${mfgKeys.join(', ')}`);
                    if (mfgKeys.includes('960')) {
                      this.log_info(`  *** FOUND ARCH MANUFACTURER ID 960 - THIS IS AN IOTILE DEVICE! ***`);
                    }
                  }
                  if (device.advertisement?.kCBAdvDataServiceUUIDs) {
                    const serviceUUIDs = device.advertisement.kCBAdvDataServiceUUIDs;
                    this.log_info(`  Service UUIDs in adv: ${serviceUUIDs.join(', ')}`);
                    const iotileV1UUID = '27c74960-3d7d-11e6-9d9d-0002a5d5c51b';
                    const iotileV2UUID = '27c74960-3d7d-11e6-9d9d-0002a5d5c51c';
                    const hasIOTileService = serviceUUIDs.some((uuid: string) =>
                      uuid.toLowerCase() === iotileV1UUID.toLowerCase() ||
                      uuid.toLowerCase() === iotileV2UUID.toLowerCase()
                    );
                    if (hasIOTileService) {
                      this.log_info(`  *** FOUND IOTILE SERVICE UUID - THIS IS AN IOTILE DEVICE! ***`);
                    }
                  }
                }
              });

              // Log summary of all discovered devices
              this.log_info(`=== SCAN SUMMARY: Found ${devices.length} devices ===`);
              devices.forEach((device, index) => {
                const name = device.name || 'Unknown';
                const rssi = device.rssi || 'N/A';
                const id = device.id || 'N/A';
                this.log_info(`  ${index + 1}. ${name} (${id}) - RSSI: ${rssi}`);
              });
              this.log_info(`=== End of scan summary ===`);

              if (this.scanCallbacks.success) {
                this.log_info(`Calling success callback with ${devices.length} devices`);
                this.log_info(`Note: IOTileAdapter will filter these to only IOTile devices`);
                this.log_info(`IOTile devices must have: Manufacturer ID 960 (Arch) OR IOTile service UUIDs`);

                // Log first device structure for debugging
                if (devices.length > 0 && devices[0]) {
                  this.log_info(`Sample device structure: ${JSON.stringify({
                    id: devices[0].id,
                    name: devices[0].name,
                    rssi: devices[0].rssi,
                    advertisementKeys: Object.keys(devices[0].advertisement || {})
                  })}`);
                }

                try {
                  this.scanCallbacks.success(devices);
                  this.log_info('Success callback completed');
                } catch (error: any) {
                  this.log_info('Error in success callback: ' + JSON.stringify(error));
                  if (failure) {
                    failure(error);
                  }
                }
              }
              if (success) {
                success();
              }
            })
            .catch((error: any) => {
              this.log_info('Stop scan error: ' + JSON.stringify(error));
              if (failure) {
                failure(error);
              }
            });
        },

        connect: (deviceID: string, success: (device: any) => void, failure: (error: any) => void) => {
          BluetoothLe.connect({ deviceId: deviceID })
            .then(() => {
              if (success) {
                success({ deviceId: deviceID });
              }
            })
            .catch((error: any) => {
              this.log_info('Connect error: ' + JSON.stringify(error));
              if (failure) {
                failure(error);
              }
            });
        },

        disconnect: (deviceID: string, success: () => void, failure: (error: any) => void) => {
          BluetoothLe.disconnect({ deviceId: deviceID })
            .then(() => {
              if (success) {
                success();
              }
            })
            .catch((error: any) => {
              this.log_info('Disconnect error: ' + JSON.stringify(error));
              if (failure) {
                failure(error);
              }
            });
        },

        isConnected: (deviceID: string, success: (connected: boolean) => void, failure: (error: any) => void) => {
          // Capacitor doesn't have isConnected, so we'll try to get services
          BluetoothLe.getServices({ deviceId: deviceID })
            .then(() => {
              if (success) {
                success(true);
              }
            })
            .catch(() => {
              if (success) {
                success(false);
              }
            });
        },

        write: (deviceID: string, serviceUUID: string, characteristicUUID: string, value: ArrayBuffer, success: () => void, failure: (error: any) => void) => {
          const base64Value = this.arrayBufferToBase64(value);
          BluetoothLe.write({
            deviceId: deviceID,
            service: serviceUUID,
            characteristic: characteristicUUID,
            value: base64Value
          })
            .then(() => {
              if (success) {
                success();
              }
            })
            .catch((error: any) => {
              this.log_info('Write error: ' + JSON.stringify(error));
              if (failure) {
                failure(error);
              }
            });
        },

        writeWithoutResponse: (deviceID: string, serviceUUID: string, characteristicUUID: string, value: ArrayBuffer, success: () => void, failure: (error: any) => void) => {
          const base64Value = this.arrayBufferToBase64(value);
          BluetoothLe.writeWithoutResponse({
            deviceId: deviceID,
            service: serviceUUID,
            characteristic: characteristicUUID,
            value: base64Value
          })
            .then(() => {
              if (success) {
                success();
              }
            })
            .catch((error: any) => {
              this.log_info('WriteWithoutResponse error: ' + JSON.stringify(error));
              if (failure) {
                failure(error);
              }
            });
        },

        startNotification: (deviceID: string, serviceUUID: string, characteristicUUID: string, success: () => void, failure: (error: any) => void) => {
          BluetoothLe.startNotifications({
            deviceId: deviceID,
            service: serviceUUID,
            characteristic: characteristicUUID
          })
            .then(() => {
              if (success) {
                success();
              }
            })
            .catch((error: any) => {
              this.log_info('StartNotification error: ' + JSON.stringify(error));
              if (failure) {
                failure(error);
              }
            });
        },

        stopNotification: (deviceID: string, serviceUUID: string, characteristicUUID: string, success: () => void, failure: (error: any) => void) => {
          BluetoothLe.stopNotifications({
            deviceId: deviceID,
            service: serviceUUID,
            characteristic: characteristicUUID
          })
            .then(() => {
              if (success) {
                success();
              }
            })
            .catch((error: any) => {
              this.log_info('StopNotification error: ' + JSON.stringify(error));
              if (failure) {
                failure(error);
              }
            });
        }
      };

            this.log_info('Capacitor BLE bridge initialized');
            this.bridgeReady = true;
            this.log_info('window.ble is now available');
          } catch (error: any) {
            this.log_info('Error initializing BLE bridge: ' + JSON.stringify(error));
            this.bridgeReady = false;
          }
        }

  private formatDeviceForCordovaFromStored(device: any): any | null {
    try {
      // Format advertisement in iOS-style format (kCBAdvData keys)
      const advertisement: any = {};

      // Convert manufacturer data to proper format
      if (device.manufacturerData && Object.keys(device.manufacturerData).length > 0) {
        const mfgData: any = {};
        for (const [key, value] of Object.entries(device.manufacturerData)) {
          const companyId = parseInt(key);
          if (!isNaN(companyId)) {
            const buffer = this.convertToArrayBuffer(value);
            mfgData[companyId] = buffer;
          }
        }
        advertisement.kCBAdvDataManufacturerData = mfgData;
      }

      // Convert service data to proper format
      if (device.serviceData && Object.keys(device.serviceData).length > 0) {
        const svcData: any = {};
        for (const [key, value] of Object.entries(device.serviceData)) {
          svcData[key] = this.convertToArrayBuffer(value);
        }
        advertisement.kCBAdvDataServiceData = svcData;
      }

      // Add local name
      if (device.name && device.name !== 'Unknown') {
        advertisement.kCBAdvDataLocalName = device.name;
      }

      // Add service UUIDs if available
      if (device.uuids && device.uuids.length > 0) {
        advertisement.kCBAdvDataServiceUUIDs = device.uuids;
      } else if (device.serviceData && Object.keys(device.serviceData).length > 0) {
        // Extract from serviceData keys
        advertisement.kCBAdvDataServiceUUIDs = Object.keys(device.serviceData);
      }

      return {
        id: device.id,
        address: device.id,
        name: device.name,
        rssi: device.rssi,
        advertisement: advertisement
      };
    } catch (error: any) {
      this.log_info('Error formatting stored device: ' + JSON.stringify(error));
      return null;
    }
  }

  private handleScanResult(result: ScanResultInternal | any) {
    try {
      const deviceId = result.device?.deviceId || 'unknown';
      const deviceName = result.device?.name || result.localName || 'Unknown';

      // Log raw advertisement data for debugging
      if (result.rawAdvertisement) {
        const rawAdvHex = this.arrayBufferToHex(result.rawAdvertisement);
        this.log_info(`  Raw advertisement (hex): ${rawAdvHex.substring(0, 100)}${rawAdvHex.length > 100 ? '...' : ''}`);
      }

      // Store raw data - we'll format it properly in stopScan
      const device = {
        id: deviceId,
        address: deviceId,
        name: deviceName,
        rssi: result.rssi || -100,
        serviceData: result.serviceData || {},
        manufacturerData: result.manufacturerData || {},
        uuids: result.uuids || [],
        rawAdvertisement: result.rawAdvertisement
      };

      // Store device by ID (update if already exists to get latest RSSI)
      this.discoveredDevices.set(deviceId, device);
      this.log_info(`Device found: ${device.name} (${deviceId}) RSSI: ${device.rssi}`);

      // Log manufacturer data if present (for debugging IOTile devices)
      // IOTile devices should have manufacturer ID 960 (Arch)
      if (result.manufacturerData && Object.keys(result.manufacturerData).length > 0) {
        const mfgKeys = Object.keys(result.manufacturerData);
        this.log_info(`  Manufacturer IDs: ${mfgKeys.join(', ')}`);
        // Check if any is Arch (960) - IOTile manufacturer
        const hasArch = mfgKeys.some(key => parseInt(key) === 960);
        if (hasArch) {
          this.log_info(`  *** IOTile device detected (Arch manufacturer ID 960) ***`);
          // Log the manufacturer data hex for analysis
          const archData = result.manufacturerData['960'];
          if (archData) {
            const archHex = this.arrayBufferToHex(archData);
            this.log_info(`  Arch manufacturer data (hex): ${archHex}`);
          }
        }
      }
      if (result.serviceData && Object.keys(result.serviceData).length > 0) {
        this.log_info(`  Service data UUIDs: ${Object.keys(result.serviceData).join(', ')}`);
      }
      if (result.uuids && result.uuids.length > 0) {
        this.log_info(`  Service UUIDs: ${result.uuids.join(', ')}`);
        // Check for IOTile service UUIDs
        const iotileV1UUID = '27c74960-3d7d-11e6-9d9d-0002a5d5c51b';
        const iotileV2UUID = '27c74960-3d7d-11e6-9d9d-0002a5d5c51c';
        const hasIOTileService = result.uuids.some((uuid: string) =>
          uuid.toLowerCase() === iotileV1UUID.toLowerCase() ||
          uuid.toLowerCase() === iotileV2UUID.toLowerCase()
        );
        if (hasIOTileService) {
          this.log_info(`  *** IOTile service UUID detected! ***`);
        }
      }
    } catch (error: any) {
      this.log_info('Error handling scan result: ' + JSON.stringify(error));
    }
  }

  private arrayBufferToHex(buffer: ArrayBuffer | DataView | any): string {
    try {
      let dataView: DataView;
      if (buffer instanceof DataView) {
        dataView = buffer;
      } else if (buffer instanceof ArrayBuffer) {
        dataView = new DataView(buffer);
      } else if (buffer && buffer.buffer) {
        dataView = new DataView(buffer.buffer);
      } else {
        return 'invalid buffer';
      }

      const hex: string[] = [];
      for (let i = 0; i < dataView.byteLength; i++) {
        const byte = dataView.getUint8(i);
        hex.push(byte.toString(16).padStart(2, '0'));
      }
      return hex.join(' ').toUpperCase();
    } catch (e) {
      return 'error converting to hex';
    }
  }

  private convertToArrayBuffer(data: any): ArrayBuffer {
    if (data instanceof ArrayBuffer) {
      return data;
    }
    if (data instanceof DataView) {
      // Create a new ArrayBuffer from DataView
      const buffer = new ArrayBuffer(data.byteLength);
      const view = new Uint8Array(buffer);
      for (let i = 0; i < data.byteLength; i++) {
        view[i] = data.getUint8(i);
      }
      return buffer;
    }
    if (typeof data === 'string') {
      // Base64 string - decode it
      try {
        const binaryString = atob(data);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        return bytes.buffer;
      } catch (e) {
        // If not base64, treat as hex or create empty buffer
        return new ArrayBuffer(0);
      }
    }
    if (data && typeof data === 'object' && data.buffer) {
      // Handle SharedArrayBuffer or other buffer-like objects
      const buffer = data.buffer;
      if (buffer instanceof ArrayBuffer) {
        return buffer;
      }
      // Convert to ArrayBuffer if it's SharedArrayBuffer
      const view = new Uint8Array(buffer);
      const newBuffer = new ArrayBuffer(view.length);
      const newView = new Uint8Array(newBuffer);
      newView.set(view);
      return newBuffer;
    }
    // Default: empty buffer
    return new ArrayBuffer(0);
  }

  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  private log_info(message: string) {
    console.log('[CapacitorBLEBridge] ' + message);
  }
}
