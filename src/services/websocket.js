/**
 * WebSocket Service - Real-time updates using Laravel Reverb
 */

import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

// Make Pusher available globally for Laravel Echo
window.Pusher = Pusher;

// Dynamically determine WebSocket URL based on window location
const getWebSocketUrl = () => {
  const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
  const hostname = window.location.hostname;
  return `${protocol}://${hostname}:8080`;
};

// Get Reverb credentials from environment variables
const REVERB_APP_KEY = process.env.REACT_APP_REVERB_APP_KEY || 'dm4eeolvmurn0y58cnbn';
const REVERB_APP_CLUSTER = process.env.REACT_APP_REVERB_APP_CLUSTER || 'mt1';

// Initialize Laravel Echo with Pusher
let echoInstance = null;

export const initializeWebSocket = () => {
  if (echoInstance) {
    return echoInstance;
  }

  echoInstance = new Echo({
    broadcaster: 'reverb',
    key: REVERB_APP_KEY,
    wsHost: window.location.hostname,
    wsPort: 8080,
    wssPort: 8080,
    forceTLS: false,
    enabledTransports: ['ws', 'wss'],
    cluster: REVERB_APP_CLUSTER,
    disableStats: true,
  });

  console.log('WebSocket connection initialized');
  return echoInstance;
};

export const getEcho = () => {
  if (!echoInstance) {
    return initializeWebSocket();
  }
  return echoInstance;
};

export const disconnectWebSocket = () => {
  if (echoInstance) {
    try {
      echoInstance.disconnect();
      echoInstance = null;
      console.log('WebSocket connection disconnected');
    } catch (error) {
      console.log('WebSocket already disconnected');
      echoInstance = null;
    }
  }
};

// Subscribe to data changes channel
export const subscribeToDataChanges = (callbacks) => {
  const echo = getEcho();

  echo.channel('qr-system')
    .listen('.App\\Events\\DataChanged', (event) => {
      console.log('Real-time update received:', event);

      const { type, action, data } = event;

      // Call appropriate callback based on type and action
      if (callbacks[type] && callbacks[type][action]) {
        callbacks[type][action](data);
      }

      // Also call a generic callback if provided
      if (callbacks.onAnyChange) {
        callbacks.onAnyChange(type, action, data);
      }
    });

  return () => {
    // Wrap in setTimeout to avoid React StrictMode double-cleanup issues
    setTimeout(() => {
      try {
        // Check if the connector exists and is in a valid state before leaving
        if (echo && echo.connector && echo.connector.pusher) {
          const connection = echo.connector.pusher.connection;
          // Only attempt to leave if connection is established or connecting
          if (connection && (connection.state === 'connected' || connection.state === 'connecting')) {
            echo.leaveChannel('qr-system');
          }
        }
      } catch (error) {
        // WebSocket may already be closed, ignore error silently
        // This is expected in React StrictMode during development
      }
    }, 0);
  };
};

export default {
  initialize: initializeWebSocket,
  getEcho,
  disconnect: disconnectWebSocket,
  subscribeToDataChanges,
};
