/**
 * German Learning RPG MVP - In-Memory Storage Adapter
 * 
 * Concrete StorageAdapter implementation backed by an in-memory Map.
 * Used for headless Node.js test execution, SSR, and as a zero-dependency fallback.
 */

import { StorageAdapter } from './storage-adapter.js';

export class MemoryStorageAdapter extends StorageAdapter {
  /**
   * @param {Object|Map} [initialData] - Optional initial key-value pairs
   */
  constructor(initialData = {}) {
    super();
    this._store = new Map();

    if (initialData instanceof Map) {
      for (const [k, v] of initialData.entries()) {
        this._store.set(String(k), typeof v === 'string' ? v : JSON.stringify(v));
      }
    } else if (initialData && typeof initialData === 'object') {
      for (const [k, v] of Object.entries(initialData)) {
        this._store.set(String(k), typeof v === 'string' ? v : JSON.stringify(v));
      }
    }
  }

  /**
   * Retrieves string value by key.
   * @param {string} key
   * @returns {string|null}
   */
  getItem(key) {
    const k = String(key);
    return this._store.has(k) ? this._store.get(k) : null;
  }

  /**
   * Sets string value by key.
   * @param {string} key
   * @param {string} value
   */
  setItem(key, value) {
    this._store.set(String(key), String(value));
  }

  /**
   * Removes key from storage.
   * @param {string} key
   */
  removeItem(key) {
    this._store.delete(String(key));
  }

  /**
   * Clears all stored key-value pairs.
   */
  clear() {
    this._store.clear();
  }

  /**
   * Returns key name at index.
   * @param {number} index
   * @returns {string|null}
   */
  key(index) {
    const keys = Array.from(this._store.keys());
    return index >= 0 && index < keys.length ? keys[index] : null;
  }

  /**
   * Returns total stored count.
   * @returns {number}
   */
  get length() {
    return this._store.size;
  }

  /**
   * Helper to dump all stored keys and values as a plain object.
   * @returns {Record<string, string>}
   */
  toJSON() {
    const obj = {};
    for (const [k, v] of this._store.entries()) {
      obj[k] = v;
    }
    return obj;
  }
}
