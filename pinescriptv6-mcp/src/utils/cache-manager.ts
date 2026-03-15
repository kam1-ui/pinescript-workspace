import fs from 'fs/promises';
import path from 'path';

interface CachedResult {
  value: string;
  timestamp: number;
}

interface CacheStats {
  hits: number;
  misses: number;
  size: number;
  memoryMB: number;
}

export class CacheManager {
  private resultCache: Map<string, CachedResult> = new Map();
  private TTL: number;
  private cachePath: string;
  private stats = { hits: 0, misses: 0 };
  private isDirty = false;
  private autoSaveInterval: NodeJS.Timeout | null = null;

  constructor(cachePath: string = 'D:/pinescript-mcp-cache', ttl: number = 1000 * 60 * 60) {
    this.cachePath = cachePath;
    this.TTL = ttl;
  }

  async initialize(): Promise<void> {
    console.error('[Cache] Initializing cache manager...');

    // Ensure cache directory exists
    try {
      await fs.mkdir(this.cachePath, { recursive: true });
    } catch (error) {
      console.error('[Cache] Warning: Could not create cache directory:', error);
    }

    // Load cache from disk
    await this.loadFromDisk();

    // Auto-save every 5 minutes
    this.autoSaveInterval = setInterval(() => {
      if (this.isDirty) {
        this.saveToDisk();
      }
    }, 5 * 60 * 1000);

    console.error(`[Cache] Initialized with ${this.resultCache.size} cached entries`);
  }

  get(key: string): string | null {
    const cached = this.resultCache.get(key);

    if (cached) {
      // Check if expired
      if (Date.now() - cached.timestamp < this.TTL) {
        this.stats.hits++;
        return cached.value;
      } else {
        // Expired, remove it
        this.resultCache.delete(key);
        this.isDirty = true;
      }
    }

    this.stats.misses++;
    return null;
  }

  set(key: string, value: string): void {
    this.resultCache.set(key, {
      value,
      timestamp: Date.now()
    });
    this.isDirty = true;
  }

  async saveToDisk(): Promise<void> {
    if (!this.isDirty) return;

    const cacheFile = path.join(this.cachePath, 'result-cache.json');

    try {
      const data = {
        version: '1.0',
        timestamp: Date.now(),
        entries: Array.from(this.resultCache.entries())
      };

      await fs.writeFile(cacheFile, JSON.stringify(data, null, 2));
      this.isDirty = false;
      console.error(`[Cache] Saved ${this.resultCache.size} entries to disk`);
    } catch (error) {
      console.error('[Cache] Error saving cache to disk:', error);
    }
  }

  async loadFromDisk(): Promise<boolean> {
    const cacheFile = path.join(this.cachePath, 'result-cache.json');

    try {
      const content = await fs.readFile(cacheFile, 'utf-8');
      const data = JSON.parse(content);

      // Validate cache version
      if (data.version !== '1.0') {
        console.error('[Cache] Cache version mismatch, rebuilding...');
        return false;
      }

      // Load entries and filter expired ones
      let loadedCount = 0;
      let expiredCount = 0;

      for (const [key, cached] of data.entries) {
        if (Date.now() - cached.timestamp < this.TTL) {
          this.resultCache.set(key, cached);
          loadedCount++;
        } else {
          expiredCount++;
        }
      }

      console.error(`[Cache] Loaded ${loadedCount} entries from disk (${expiredCount} expired)`);
      return true;
    } catch (error) {
      // Cache file doesn't exist or is corrupted, that's ok
      console.error('[Cache] No valid cache file found, starting fresh');
      return false;
    }
  }

  clear(): void {
    this.resultCache.clear();
    this.isDirty = true;
    this.stats = { hits: 0, misses: 0 };
  }

  async clearDisk(): Promise<void> {
    const cacheFile = path.join(this.cachePath, 'result-cache.json');
    try {
      await fs.unlink(cacheFile);
      console.error('[Cache] Disk cache cleared');
    } catch (error) {
      // File doesn't exist, that's ok
    }
  }

  getStats(): CacheStats {
    const serialized = JSON.stringify(Array.from(this.resultCache.entries()));
    return {
      hits: this.stats.hits,
      misses: this.stats.misses,
      size: this.resultCache.size,
      memoryMB: parseFloat((serialized.length / 1024 / 1024).toFixed(2))
    };
  }

  getHitRate(): number {
    const total = this.stats.hits + this.stats.misses;
    return total === 0 ? 0 : (this.stats.hits / total) * 100;
  }

  async shutdown(): Promise<void> {
    if (this.autoSaveInterval) {
      clearInterval(this.autoSaveInterval);
    }
    await this.saveToDisk();
    console.error('[Cache] Shutdown complete');
  }
}

// LRU Cache for limiting memory usage
export class LRUCache<K, V> {
  private cache: Map<K, V>;
  private maxSize: number;

  constructor(maxSize: number = 500) {
    this.cache = new Map();
    this.maxSize = maxSize;
  }

  get(key: K): V | undefined {
    const value = this.cache.get(key);
    if (value !== undefined) {
      // Move to end (most recent)
      this.cache.delete(key);
      this.cache.set(key, value);
    }
    return value;
  }

  set(key: K, value: V): void {
    // Delete if exists (to re-add at end)
    if (this.cache.has(key)) {
      this.cache.delete(key);
    }

    // Remove oldest if at capacity
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) {
        this.cache.delete(firstKey);
      }
    }

    this.cache.set(key, value);
  }

  has(key: K): boolean {
    return this.cache.has(key);
  }

  size(): number {
    return this.cache.size;
  }

  clear(): void {
    this.cache.clear();
  }
}
