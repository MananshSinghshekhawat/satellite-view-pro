// Geocoding service using Nominatim (OpenStreetMap)
// Free service, no API key required

export interface GeocodingResult {
  lat: number;
  lon: number;
  display_name: string;
  boundingbox?: string[];
}

export async function geocodeLocation(query: string): Promise<GeocodingResult | null> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?` +
      new URLSearchParams({
        q: query,
        format: 'json',
        limit: '1',
        'accept-language': 'en',
      }),
      {
        headers: {
          'User-Agent': 'AOI-Creation-App',
        },
      }
    );

    if (!response.ok) {
      throw new Error('Geocoding request failed');
    }

    const data = await response.json();
    
    if (data && data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lon: parseFloat(data[0].lon),
        display_name: data[0].display_name,
        boundingbox: data[0].boundingbox,
      };
    }

    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
}
