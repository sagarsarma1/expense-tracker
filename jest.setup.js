// Mock IndexedDB for Jest environment
if (typeof window === 'undefined') {
  global.indexedDB = {
    open: jest.fn(() => ({
      onupgradeneeded: null,
      onsuccess: null,
      onerror: null,
    })),
  };
  global.IDBKeyRange = {}; // Mock IDBKeyRange as it might be used by some IndexedDB libraries

  // Polyfill TextEncoder and TextDecoder for JSDOM environment
  const { TextEncoder, TextDecoder } = require('util');
  global.TextEncoder = TextEncoder;
  global.TextDecoder = TextDecoder;
}