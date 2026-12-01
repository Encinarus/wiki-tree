export interface ManifestAssetEntry {
  name: string;
  category: string;
  era_lods: number[];
  linked_nodes: string[];
  base_url: string;
  variants: Record<string, string>;
}

export interface SpriteManifest {
  version: string;
  projection: string;
  base_width: number;
  base_height: number;
  anchor: { x: number; y: number };
  assets: Record<string, ManifestAssetEntry>;
}

function resolveAssetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${path.replace(/^\/+/, '')}`;
}

export class AssetLoader {
  manifest: SpriteManifest | null = null;
  private bitmapCache = new Map<string, HTMLCanvasElement>();
  private loading = new Map<string, Promise<HTMLCanvasElement | null>>();
  private failedCount = 0;

  async init(): Promise<void> {
    const res = await fetch(resolveAssetUrl('/assets/manifest.json'));
    if (!res.ok) throw new Error(`Failed to fetch manifest.json: ${res.status}`);
    const rawManifest = (await res.json()) as SpriteManifest;
    for (const entry of Object.values(rawManifest.assets)) {
      entry.base_url = resolveAssetUrl(entry.base_url);
      for (const [k, v] of Object.entries(entry.variants)) {
        entry.variants[k] = resolveAssetUrl(v);
      }
    }
    this.manifest = rawManifest;

    // Preload P0/common terrain and core sprites upfront cleanly without blocking UI render
    const preloadKeys = Object.keys(this.manifest.assets).slice(0, 48);
    await Promise.allSettled(preloadKeys.map(k => this.loadUrl(this.manifest!.assets[k].base_url)));
  }

  getUrl(assetId: string, variant?: string): string | null {
    const entry = this.manifest?.assets[assetId];
    if (!entry) return null;
    if (variant && entry.variants[variant]) return entry.variants[variant];
    return entry.base_url;
  }

  getSpriteSync(assetId: string, variant?: string): HTMLCanvasElement | null {
    const url = this.getUrl(assetId, variant);
    if (!url) return null;
    const cached = this.bitmapCache.get(url);
    if (cached) return cached;
    if (!this.loading.has(url)) {
      void this.loadUrl(url);
    }
    if (variant) {
      const base = this.bitmapCache.get(this.manifest?.assets[assetId]?.base_url ?? '');
      if (base) return base;
    }
    return null;
  }

  private loadUrl(url: string): Promise<HTMLCanvasElement | null> {
    const existing = this.loading.get(url);
    if (existing) return existing;

    const p = new Promise<HTMLCanvasElement | null>((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        // Bake SVG once into a crisp 2x bitmap canvas so Canvas 2D blits without re-rasterizing vectors
        const off = document.createElement('canvas');
        off.width = img.naturalWidth || 128;
        off.height = img.naturalHeight || 112;
        const octx = off.getContext('2d');
        octx?.drawImage(img, 0, 0);
        this.bitmapCache.set(url, off);
        resolve(off);
      };
      img.onerror = () => {
        this.failedCount++;
        resolve(null);
      };
      img.src = url;
    });
    this.loading.set(url, p);
    return p;
  }

  getStats(): { cached: number; failed: number } {
    return { cached: this.bitmapCache.size, failed: this.failedCount };
  }
}
