import QRCodeLib from 'qrcode';
import { Html5Qrcode } from 'html5-qrcode';

/**
 * Generate and download a QR code for an item
 */
export const downloadQRCode = async (item) => {
  try {
    const qrData = JSON.stringify({ number: item.number, name: item.name, type: item.type });
    const qrCodeDataUrl = await QRCodeLib.toDataURL(qrData, {
      width: 512,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    const link = document.createElement('a');
    link.href = qrCodeDataUrl;
    link.download = `QR-${item.number}-${item.name}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error('Error generating QR code:', error);
    alert('Failed to generate QR code');
  }
};

/**
 * Generate QR code data URL for display
 */
export const generateQRCodeURL = async (item) => {
  try {
    const qrData = JSON.stringify({ number: item.number, name: item.name, type: item.type });
    const url = await QRCodeLib.toDataURL(qrData, {
      width: 256,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });
    return url;
  } catch (error) {
    console.error('Error generating QR code:', error);
    return null;
  }
};

/**
 * Start the camera scanner
 */
export const startCameraScanner = async (html5QrCodeRef, onSuccess, onError) => {
  try {
    if (!html5QrCodeRef.current) {
      html5QrCodeRef.current = new Html5Qrcode("qr-reader");
    }

    await html5QrCodeRef.current.start(
      { facingMode: "environment" },
      {
        fps: 10,
        qrbox: { width: 250, height: 250 }
      },
      (decodedText) => {
        onSuccess(decodedText);
      },
      (errorMessage) => {
        // Silent error handling for scanning process
      }
    );
    return true;
  } catch (error) {
    console.error('Error starting camera:', error);
    if (onError) onError(error);
    return false;
  }
};

/**
 * Stop the camera scanner
 */
export const stopCameraScanner = async (html5QrCodeRef, isScannerActive) => {
  try {
    if (html5QrCodeRef.current && isScannerActive) {
      const state = html5QrCodeRef.current.getState();
      if (state === 2) { // Scanner is running
        await html5QrCodeRef.current.stop();
      }
    }
    return true;
  } catch (error) {
    console.error('Error stopping camera:', error);
    return false;
  }
};

/**
 * Parse scanned code and find the item
 */
export const parseScannedCode = (decodedText, items) => {
  let itemNumber = decodedText.trim();

  // Try to parse as JSON first
  if (decodedText.startsWith('{')) {
    try {
      const parsed = JSON.parse(decodedText);
      itemNumber = parsed.number;
    } catch (e) {
      // If not valid JSON, try to find item by name or number
    }
  }

  // Try to find by number first, then by name
  let item = items.find(i => i.number === itemNumber);
  if (!item) {
    item = items.find(i => i.name.toLowerCase() === itemNumber.toLowerCase());
  }

  return item;
};

/**
 * Check if user has permission to scan the item type
 */
export const checkScanPermission = (item, userPermissions) => {
  const canScan =
    (item.type === 'machine' && userPermissions.canScanMachines) ||
    (item.type === 'employee' && userPermissions.canScanEmployees) ||
    (item.type === 'tool' && userPermissions.canScanTools) ||
    (item.type === 'tipper' && userPermissions.canScanTippers);

  return canScan;
};
