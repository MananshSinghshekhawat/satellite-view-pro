# API Documentation

## Current API (Client-Side)

This application currently uses **client-side only** architecture with localStorage persistence. Below is the documentation for the current implementation and future backend API design.

---

## Frontend Store API (Zustand)

### State Interface

```typescript
interface AOIStore {
  areas: AOIArea[];
  selectedAreaId: string | null;
  addArea: (area: AOIArea) => void;
  removeArea: (id: string) => void;
  selectArea: (id: string | null) => void;
  loadPersistedAreas: (map: L.Map, drawnItems: L.FeatureGroup) => void;
  clearAllAreas: () => void;
}

interface AOIArea {
  id: string;
  type: string;
  geoJSON: GeoJSON.Feature;
  layer: any;
  name?: string;
  createdAt?: string;
}
```

### Methods

#### `addArea(area: AOIArea)`
Adds a new area of interest to the store and localStorage.

**Example:**
```typescript
const { addArea } = useAOIStore();

addArea({
  id: '123',
  type: 'polygon',
  geoJSON: { type: 'Feature', geometry: {...}, properties: {} },
  layer: leafletLayer,
  name: 'Downtown Area',
  createdAt: new Date().toISOString()
});
```

#### `removeArea(id: string)`
Removes an area by ID from store and localStorage.

**Example:**
```typescript
const { removeArea } = useAOIStore();
removeArea('123');
```

#### `selectArea(id: string | null)`
Sets the currently selected area.

**Example:**
```typescript
const { selectArea } = useAOIStore();
selectArea('123'); // Select
selectArea(null);  // Deselect
```

#### `loadPersistedAreas(map: L.Map, drawnItems: L.FeatureGroup)`
Loads saved areas from localStorage and renders them on the map.

**Example:**
```typescript
const { loadPersistedAreas } = useAOIStore();
loadPersistedAreas(mapInstance, drawnItemsLayer);
```

#### `clearAllAreas()`
Removes all areas from store and localStorage.

**Example:**
```typescript
const { clearAllAreas } = useAOIStore();
clearAllAreas();
```

---

## Geocoding API (Nominatim)

### Search Location

**Endpoint:** `GET https://nominatim.openstreetmap.org/search`

**Parameters:**
- `q` - Search query (e.g., "Düsseldorf, Germany")
- `format` - Response format (`json`)
- `limit` - Max results (`1`)
- `accept-language` - Language (`en`)

**Example Request:**
```typescript
import { geocodeLocation } from '@/lib/geocoding';

const result = await geocodeLocation('Düsseldorf');
// Returns: { lat: 51.2277, lon: 6.7735, display_name: "..." }
```

**Example Response:**
```json
{
  "lat": "51.2277411",
  "lon": "6.7734556",
  "display_name": "Düsseldorf, North Rhine-Westphalia, Germany",
  "boundingbox": ["51.1077411", "51.3477411", "6.6534556", "6.8934556"]
}
```

**Rate Limits:**
- 1 request per second
- User-Agent header required

---

## WMS Layer API (NRW Geobasis)

### Get Map Tiles

**Base URL:** `https://www.wms.nrw.de/geobasis/wms_nw_dop`

**Parameters:**
- `SERVICE=WMS`
- `VERSION=1.3.0`
- `REQUEST=GetMap`
- `LAYERS=nw_dop_rgb` (RGB aerial imagery)
- `BBOX={minx},{miny},{maxx},{maxy}`
- `WIDTH=256`
- `HEIGHT=256`
- `CRS=EPSG:3857`
- `FORMAT=image/png`

**Example URL:**
```
https://www.wms.nrw.de/geobasis/wms_nw_dop?
  SERVICE=WMS&
  VERSION=1.3.0&
  REQUEST=GetMap&
  LAYERS=nw_dop_rgb&
  BBOX=850000,6700000,851000,6701000&
  WIDTH=256&
  HEIGHT=256&
  CRS=EPSG:3857&
  FORMAT=image/png
```

**Leaflet Integration:**
```typescript
L.tileLayer.wms('https://www.wms.nrw.de/geobasis/wms_nw_dop', {
  layers: 'nw_dop_rgb',
  format: 'image/png',
  transparent: true,
  attribution: '© Geobasis NRW'
});
```

---

## Future Backend API Design

### Authentication

#### POST `/api/auth/register`
Register new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "secure_password",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "user": {
    "id": "uuid-v4",
    "email": "user@example.com",
    "name": "John Doe",
    "created_at": "2024-01-01T00:00:00Z"
  },
  "token": "jwt-token"
}
```

#### POST `/api/auth/login`
Login existing user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "secure_password"
}
```

**Response:**
```json
{
  "user": { ... },
  "token": "jwt-token"
}
```

---

### Areas of Interest

#### GET `/api/aois`
List all AOIs for authenticated user.

**Query Parameters:**
- `limit` - Max results (default: 50)
- `offset` - Pagination offset (default: 0)
- `bbox` - Filter by bounding box: `minLon,minLat,maxLon,maxLat`

**Example Request:**
```bash
curl -H "Authorization: Bearer <token>" \
  "https://api.example.com/api/aois?limit=10&offset=0"
```

**Response:**
```json
{
  "aois": [
    {
      "id": "uuid-v4",
      "name": "Downtown Area",
      "type": "polygon",
      "geometry": {
        "type": "Polygon",
        "coordinates": [[...]]
      },
      "properties": {
        "area_sqm": 500000,
        "perimeter_m": 3000
      },
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ],
  "total": 100,
  "limit": 10,
  "offset": 0
}
```

#### POST `/api/aois`
Create new AOI.

**Request Body:**
```json
{
  "name": "Industrial Zone",
  "type": "polygon",
  "geometry": {
    "type": "Polygon",
    "coordinates": [[[6.7, 51.2], [6.8, 51.2], [6.8, 51.3], [6.7, 51.3], [6.7, 51.2]]]
  },
  "properties": {
    "description": "Manufacturing area"
  }
}
```

**Response:**
```json
{
  "id": "uuid-v4",
  "name": "Industrial Zone",
  "type": "polygon",
  "geometry": {...},
  "properties": {...},
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

#### GET `/api/aois/:id`
Get single AOI by ID.

**Response:**
```json
{
  "id": "uuid-v4",
  "name": "Downtown Area",
  ...
}
```

#### PUT `/api/aois/:id`
Update existing AOI.

**Request Body:**
```json
{
  "name": "Updated Name",
  "geometry": {...}
}
```

**Response:**
```json
{
  "id": "uuid-v4",
  "name": "Updated Name",
  "updated_at": "2024-01-02T00:00:00Z"
}
```

#### DELETE `/api/aois/:id`
Delete AOI.

**Response:**
```json
{
  "message": "AOI deleted successfully"
}
```

---

### Shapefile Import

#### POST `/api/import/shapefile`
Import shapefile or GeoJSON.

**Request:**
- Content-Type: `multipart/form-data`
- Body: File upload (`.shp` + `.shx` + `.dbf` or `.zip`)

**Response:**
```json
{
  "imported": 15,
  "aois": [
    {
      "id": "uuid-v4",
      "name": "Imported Feature 1",
      ...
    }
  ]
}
```

---

### Export

#### GET `/api/aois/export?format=geojson`
Export all AOIs in specified format.

**Query Parameters:**
- `format` - Export format: `geojson`, `kml`, `shapefile`
- `ids` - Comma-separated AOI IDs (optional)

**Response:**
- GeoJSON: `application/geo+json`
- KML: `application/vnd.google-earth.kml+xml`
- Shapefile: `application/zip`

---

## Error Responses

All error responses follow this format:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid geometry",
    "details": {
      "field": "geometry",
      "reason": "Polygon must have at least 4 coordinates"
    }
  }
}
```

**Error Codes:**
- `VALIDATION_ERROR` - Invalid input (400)
- `UNAUTHORIZED` - Missing/invalid auth token (401)
- `FORBIDDEN` - Insufficient permissions (403)
- `NOT_FOUND` - Resource not found (404)
- `RATE_LIMIT` - Too many requests (429)
- `SERVER_ERROR` - Internal server error (500)

---

## Rate Limits

**Current (Nominatim):**
- 1 request/second
- No authentication required

**Future Backend:**
- Free tier: 100 requests/hour
- Pro tier: 1000 requests/hour
- Enterprise: Unlimited

---

## WebSocket API (Future)

For real-time collaboration:

```typescript
// Connect
const ws = new WebSocket('wss://api.example.com/ws');

// Subscribe to AOI updates
ws.send(JSON.stringify({
  type: 'subscribe',
  channel: 'aois'
}));

// Receive updates
ws.onmessage = (event) => {
  const { type, data } = JSON.parse(event.data);
  
  switch(type) {
    case 'aoi_created':
      // Add AOI to map
      break;
    case 'aoi_updated':
      // Update existing AOI
      break;
    case 'aoi_deleted':
      // Remove AOI from map
      break;
  }
};
```

---

## GraphQL API (Alternative)

```graphql
type Query {
  aois(limit: Int, offset: Int, bbox: [Float!]): AOIConnection!
  aoi(id: ID!): AOI
}

type Mutation {
  createAOI(input: CreateAOIInput!): AOI!
  updateAOI(id: ID!, input: UpdateAOIInput!): AOI!
  deleteAOI(id: ID!): Boolean!
}

type AOI {
  id: ID!
  name: String!
  type: String!
  geometry: GeoJSON!
  properties: JSON
  createdAt: DateTime!
  updatedAt: DateTime!
}

type AOIConnection {
  nodes: [AOI!]!
  totalCount: Int!
  pageInfo: PageInfo!
}
```

---

## SDK Example (Future)

```typescript
import { AOIClient } from '@aoi-creation/sdk';

const client = new AOIClient({
  apiKey: 'your-api-key',
  baseURL: 'https://api.example.com'
});

// Create AOI
const aoi = await client.aois.create({
  name: 'New Area',
  geometry: {...}
});

// List AOIs
const { aois, total } = await client.aois.list({
  limit: 10,
  bbox: [6.7, 51.2, 6.8, 51.3]
});

// Update AOI
await client.aois.update(aoi.id, {
  name: 'Updated Name'
});

// Delete AOI
await client.aois.delete(aoi.id);
```

---

## Testing

```bash
# Test geocoding
curl "https://nominatim.openstreetmap.org/search?q=Düsseldorf&format=json&limit=1"

# Test WMS (in browser)
https://www.wms.nrw.de/geobasis/wms_nw_dop?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetCapabilities
```

---

For implementation details, see [ARCHITECTURE.md](./ARCHITECTURE.md).
