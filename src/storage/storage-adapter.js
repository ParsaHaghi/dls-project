/**
 * German Learning RPG MVP - Abstract Storage Adapter
 * 
 * Defines the unified persistence interface adhering to the W3C Web Storage specification.
 * Supports cross-environment execution (browser localStorage vs. in-memory headless testing).
 */

export class StorageAdapter {
  /**
   * Retrieves the value associated with the given key.
   * @param {string} key - Storage key
   * @returns {string|null} The stored string value, or null if key does not exist.
   */
  getItem(key) {
    throw new Error('StorageAdapter.getItem() must be implemented by subclass.');
  }

  /**
   * Sets the value for the given key.
   * @param {string} key - Storage key
   * @param {string} value - String value to store
   * @returns {void}
   */
  setItem(key, value) {
    throw new Error('StorageAdapter.setItem() must be implemented by subclass.');
  }

  /**
   * Removes the item associated with the given key.
   * @param {string} key - Storage key
   * @returns {void}
   */
  removeItem(key) {
    throw new Error('StorageAdapter.removeItem() must be implemented by subclass.');
  }

  /**
   * Clears all stored key-value pairs.
   * @returns {void}
   */
  clear() {
    throw new Error('StorageAdapter.clear() must be implemented by subclass.');
  }

  /**
   * Returns the name of the nth key in storage.
   * @param {number} index - 0-based key index
   * @returns {string|null}
   */
  key(index) {
    throw new Error('StorageAdapter.key() must be implemented by subclass.');
  }

  /**
   * Returns the total number of stored keys.
   * @returns {number}
   */
  get length() {
    throw new Error('StorageAdapter.length getter must be implemented by subclass.');
  }
}
