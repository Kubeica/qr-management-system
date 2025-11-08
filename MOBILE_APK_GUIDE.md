# QR Management System - Mobile APK Build Guide

## Overview
Your QR Management System now supports:
- ✅ **Offline functionality** - Work without internet
- ✅ **Automatic sync** - Data syncs when online
- ✅ **Timestamp preservation** - Maintains accurate time records
- ✅ **Android APK** - Can be installed on Android devices

---

## 🚀 Quick Start - Building Your APK

### Prerequisites
1. **Android Studio** installed on your computer
   - Download from: https://developer.android.com/studio
   - Install Android SDK and build tools

2. **Java JDK 11 or higher** installed

### Build Steps

#### 1. Configure API URL for Mobile
Edit `.env` file and uncomment the API URL line with your server's IP:
```env
REACT_APP_API_URL=http://YOUR_SERVER_IP:8000/api
```
Replace `YOUR_SERVER_IP` with your actual server IP address (e.g., `192.168.1.100`)

#### 2. Build the React App
```bash
npm run build
```

#### 3. Sync with Capacitor
```bash
npx cap sync android
```

#### 4. Open in Android Studio
```bash
npx cap open android
```

#### 5. Build APK in Android Studio
1. In Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**
2. Wait for build to complete
3. Click "locate" to find your APK file
4. APK will be at: `android/app/build/outputs/apk/debug/app-debug.apk`

#### 6. Install APK on Android Device
- **Method 1**: Connect device via USB and click "Run" in Android Studio
- **Method 2**: Copy APK to phone and install manually
- **Method 3**: Share APK via email/cloud and install on device

---

## 📱 Using the Mobile App

### Offline Features

#### How Offline Mode Works
1. **Data Storage**: All data is saved locally using IndexedDB
2. **Queue System**: Operations are queued when offline
3. **Auto-Sync**: When internet returns, data automatically syncs to server
4. **Timestamps**: Original timestamps are preserved during sync

#### Status Indicator
The bottom status bar shows:
- 🟢 **Green dot**: Online and connected
- 🔴 **Red dot**: Offline mode
- **Badge**: Number of pending items to sync
- **Sync button**: Manual sync trigger (when online)

#### Offline Operations Supported
- ✅ Create new items
- ✅ Scan QR codes
- ✅ Clock in/out work hours
- ✅ Record tipper loads
- ✅ View cached data
- ✅ Create users (admin)

### Testing Offline Functionality

#### On Web Browser
1. Open Developer Tools (F12)
2. Go to "Network" tab
3. Enable "Offline" mode
4. Test creating/editing data
5. Disable "Offline" mode
6. Watch data sync automatically

#### On Mobile Device
1. Turn on Airplane mode
2. Use the app normally
3. Turn off Airplane mode
4. Watch status bar sync indicator
5. Data will sync automatically

---

## 🔧 Configuration

### API URL Configuration
The app auto-detects the API URL based on how you access it:
- `http://localhost:3000` → `http://localhost:8000/api`
- `http://192.168.1.50:3000` → `http://192.168.1.50:8000/api`

For mobile apps, you must set a fixed IP in `.env`:
```env
REACT_APP_API_URL=http://192.168.1.100:8000/api
```

### Sync Interval
Default: 30 seconds when online
To change, edit `src/services/syncManager.js`:
```javascript
const SYNC_INTERVAL = 30000; // Change to desired ms
```

### Max Retry Count
If a sync fails, it retries 3 times before giving up.
To change, edit `src/services/syncManager.js`:
```javascript
const MAX_RETRY_COUNT = 3; // Change as needed
```

---

## 📊 How It Works

### Architecture

```
┌─────────────────┐
│  React UI       │
│  Components     │
└────────┬────────┘
         │
    ┌────▼────────────────────┐
    │ Offline-First API Layer │
    └────┬──────────┬─────────┘
         │          │
    ┌────▼────┐ ┌──▼─────────┐
    │ Online  │ │  Offline   │
    │ Server  │ │  Storage   │
    │  API    │ │ (IndexedDB)│
    └─────────┘ └──┬─────────┘
                   │
              ┌────▼──────┐
              │Sync Queue │
              └───────────┘
```

### Sync Flow

1. **User Action** (e.g., scan QR code)
2. **Check Network Status**
   - Online → Send to server → Save to local cache
   - Offline → Save to local storage → Add to sync queue
3. **Network Comes Online**
   - Auto-sync triggers
   - Process sync queue items
   - Preserve original timestamps
   - Remove from queue on success
4. **User Sees Updated Status**

### Data Tables (IndexedDB)

- `users` - User accounts
- `items` - QR code items
- `scans` - Scan history
- `workHours` - Clock in/out records
- `tipperLoads` - Tipper load records
- `syncQueue` - Pending operations

---

## 🛠️ Troubleshooting

### App Won't Sync
1. Check network status indicator
2. Verify server is running and accessible
3. Check API URL configuration
4. Try manual sync button
5. Check browser/app console for errors

### Data Not Saving Offline
1. Check browser/device storage permissions
2. Clear IndexedDB and try again
3. Check console for IndexedDB errors

### APK Build Fails
1. Ensure Java JDK is installed
2. Ensure Android SDK is properly configured
3. Run `npx cap sync android` again
4. Clean build: `./gradlew clean` in android folder

### Timestamps are Wrong
1. Check device/computer time settings
2. Timestamps are captured when action occurs
3. Server validates timestamps on sync

---

## 📝 Example Usage Workflow

### Scenario: Field Worker Using App Offline

1. **Morning** (Online)
   - Worker opens app
   - Data syncs from server
   - All items and recent scans cached

2. **During Day** (Goes Offline)
   - Network unavailable in remote area
   - Worker scans QR codes
   - Records work hours
   - Logs tipper loads
   - All data saved locally
   - Sync queue builds up

3. **End of Day** (Back Online)
   - Worker returns to office with WiFi
   - App detects online status
   - Auto-sync starts
   - All queued operations upload
   - Original timestamps preserved
   - Status bar shows "X items synced"

4. **Manager** (In Office)
   - Sees real-time updates
   - All timestamps match when work was done
   - Reports show accurate data

---

## 🔐 Security Notes

- Data is stored locally on device (encrypted by Android)
- Sync queue preserves authentication tokens
- Always use HTTPS in production
- Consider encrypting sensitive data in IndexedDB

---

## 📚 API Reference

### Using Offline-First API in Your Code

```javascript
import offlineFirstAPI from './services/offlineFirstAPI';

// GET request with offline cache
const items = await offlineFirstAPI.get('/items', {
  cacheName: 'items',
  forceOnline: false
});

// POST request (auto-queues if offline)
const newItem = await offlineFirstAPI.post('/items', {
  name: 'New Item',
  description: 'Test'
}, {
  cacheName: 'items',
  preserveTimestamp: true
});

// Check if response is from offline cache
if (offlineFirstAPI.isOfflineResponse(response)) {
  console.log('Data loaded from offline cache');
}
```

### Using Sync Hook in Components

```javascript
import { useOfflineSync } from './hooks/useOfflineSync';

function MyComponent() {
  const {
    isOnline,
    isSyncing,
    pendingItems,
    lastSyncTime,
    manualSync
  } = useOfflineSync();

  return (
    <div>
      <p>Status: {isOnline ? 'Online' : 'Offline'}</p>
      <p>Pending: {pendingItems}</p>
      {isOnline && <button onClick={manualSync}>Sync Now</button>}
    </div>
  );
}
```

---

## 🚀 Deployment Options

### 1. Development APK (Debug)
- Built with: `Build → Build APK(s)`
- Includes debugging
- Larger file size
- For testing only

### 2. Release APK (Production)
- Build → Generate Signed Bundle/APK
- Requires signing key
- Optimized and minified
- For distribution

### 3. Google Play Store
- Upload AAB (Android App Bundle)
- Requires developer account ($25 one-time)
- Automatic updates

---

## 📞 Support

For issues or questions:
1. Check console logs for errors
2. Verify network connectivity
3. Test on web browser first
4. Check server logs
5. Review this guide

---

## 🎉 Summary

Your QR Management System is now:
- ✅ Fully offline-capable
- ✅ Auto-syncing with timestamp preservation
- ✅ Ready to build as Android APK
- ✅ Production-ready

**Next Steps:**
1. Build your first APK
2. Test on physical device
3. Test offline functionality
4. Deploy to production server
5. Distribute to users

Enjoy your offline-first mobile QR system! 🚀
