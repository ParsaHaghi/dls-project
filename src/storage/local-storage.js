/**
 * German Learning RPG MVP - Browser Local Storage Adapter
 * 
 * Concrete StorageAdapter implementation wrapping window.localStorage
 * with comprehensive error handling (e.g., QuotaExceededError, SecurityError,
 * headless environments without window/localStorage).
 */

import { StorageAdapter } from './storage-adapter.js';

export class LocalStorageAdapter extends StorageAdapter {
  constructor() {
    super();
    this._fallbackMap = new Map();
    this._isAvailable = this._checkAvailability();
  }

  /**
   * Probes if localStorage is accessible and writable in the current runtime.
   * @private
   * @returns {boolean}
   */
  _checkAvailability() {
    try {
      if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        const testKey = '__storage_test_key__';
        globalThis.localStorage.setItem(testKey, testKey);
        globalThis.localStorage.removeItem(testKey);
        return true;
      }
    } catch (_) {
      // SecurityError, QuotaExceeded, or headless environment without storage
    }
    return false;
  }

  /**
   * Retrieves item by key.
   * @param {string} key
   * @returns {string|null}
   */
  getItem(key) {
    const k = String(key);
    if (this._isAvailable) {
      try {
        return globalThis.localStorage.getItem(k);
      } catch (err) {
        console.warn(`LocalStorageAdapter: Failed to get item for key "${k}":`, err);
      }
    }
    return this._fallbackMap.has(k) ? this._fallbackMap.get(k) : null;
  }

  /**
   * Stores key-value string.
   * @param {string} key
   * @param {string} value
   */
  setItem(key, value) {
    const k = String(key);
    const v = String(value);
    if (this._isAvailable) {
      try {
        globalThis.localStorage.setItem(k, v);
        return;
      } catch (err) {
        // Check for QuotaExceededError or DOMException
        console.warn(`LocalStorageAdapter: setItem failed for key "${k}". Falling back to in-memory:`, err);
      }
    }
    this._fallbackMap.set(k, v);
  }

  /**
   * Removes key from storage.
   * @param {string} key
   */
  removeItem(key) {
    const k = String(key);
    if (this._isAvailable) {
      try {
        globalThis.localStorage.removeItem(k);
      } catch (err) {
        console.warn(`LocalStorageAdapter: Failed to remove item for key "${k}":`, err);
      }
    }
    this._fallbackMap.delete(k);
  }

  /**
   * Clears all entries.
   */
  clear() {
    if (this._isAvailable) {
      try {
        globalThis.localStorage.clear();
      } catch (err) {
        console.warn('LocalStorageAdapter: Failed to clear localStorage:', err);
      }
    }
    this._fallbackMap.clear();
  }

  /**
   * Returns key name at index.
   * @param {number} index
   * @returns {string|null}
   */
  key(index) {
    if (this._isAvailable) {
      try {
        return globalThis.localStorage.key(index);
      } catch (_) {}
    }
    const keys = Array.from(this._fallbackMap.keys());
    return index >= 0 && index < keys.length ? keys[index] : null;
  }

  /**
   * Returns total stored count.
   * @returns {number}
   */
  get length() {
    if (this._isAvailable) {
      try {
        return globalThis.localStorage.length;
      } catch (_) {}
    }
    return this._fallbackMap.size;
  }
}
