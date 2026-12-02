const GOOGLE_ROUTES_URL =
  'https://routes.googleapis.com/directions/v2:computeRoutes'
const GOOGLE_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string

export async function getTransitDirections(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
): Promise<{ durationMinutes: number; distanceKm: number } | null> {
  if (!GOOGLE_API_KEY) return null

  const res = await fetch(GOOGLE_ROUTES_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': GOOGLE_API_KEY,
      'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters',
    },
    body: JSON.stringify({
      origin: { location: { latLng: { latitude: fromLat, longitude: fromLng } } },
      destination: { location: { latLng: { latitude: toLat, longitude: toLng } } },
      travelMode: 'TRANSIT',
    }),
  })

  if (!res.ok) return null

  const data = await res.json()
  const route = data.routes?.[0]
  if (!route) return null

  const durationSeconds = parseInt(route.duration, 10)
  if (Number.isNaN(durationSeconds)) return null

  return {
    durationMinutes: Math.round(durationSeconds / 60),
    distanceKm: Math.round((route.distanceMeters / 1000) * 10) / 10,
  }
}
