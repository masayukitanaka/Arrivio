import type { ETAResult, TransportMode } from './types'

interface CacheEntry {
  etas: ETAResult[]
  timestamp: number
}

const CACHE_TTL = 30 * 60 * 1000

function cacheKey(fromLat: number, fromLng: number, mode: TransportMode): string {
  return `eta_cache_${mode}_${fromLat.toFixed(4)}_${fromLng.toFixed(4)}`
}

export async function getCachedETAs(
  fromLat: number,
  fromLng: number,
  mode: TransportMode,
): Promise<ETAResult[] | null> {
  const key = cacheKey(fromLat, fromLng, mode)
  const result = await chrome.storage.local.get(key)
  const entry = result[key] as CacheEntry | undefined

  if (!entry) return null
  if (Date.now() - entry.timestamp > CACHE_TTL) {
    await chrome.storage.local.remove(key)
    return null
  }

  return entry.etas
}

export async function setCachedETAs(
  fromLat: number,
  fromLng: number,
  mode: TransportMode,
  etas: ETAResult[],
): Promise<void> {
  const key = cacheKey(fromLat, fromLng, mode)
  const entry: CacheEntry = { etas, timestamp: Date.now() }
  await chrome.storage.local.set({ [key]: entry })
}

export async function clearETACache(): Promise<void> {
  const all = await chrome.storage.local.get(null)
  const keys = Object.keys(all).filter((key) => key.startsWith('eta_cache_'))
  if (keys.length > 0) {
    await chrome.storage.local.remove(keys)
  }
}
