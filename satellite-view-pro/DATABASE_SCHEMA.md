# Database Schema

## Overview

This document describes the database schema for a future backend implementation using PostgreSQL with PostGIS extension for geospatial capabilities.

---

## ER Diagram

```
┌─────────────────────────────┐
│         users               │
├─────────────────────────────┤
│ id              UUID PK     │
│ email           VARCHAR     │
│ password_hash   VARCHAR     │
│ name            VARCHAR     │
│ avatar_url      VARCHAR     │
│ created_at      TIMESTAMP   │
│ updated_at      TIMESTAMP   │
└─────────────────────────────┘
          │
          │ 1:N
          │
          ▼
┌─────────────────────────────┐
│       aoi_areas             │
├─────────────────────────────┤
│ id              UUID PK     │
│ user_id         UUID FK     │◄─────┐
│ name            VARCHAR     │      │
│ description     TEXT        │      │
│ type            VARCHAR     │      │ N:1
│ geometry        GEOMETRY    │      │
│ properties      JSONB       │      │
│ area_sqm        FLOAT       │      │
│ perimeter_m     FLOAT       │      │
│ bbox            BOX2D       │      │
│ created_at      TIMESTAMP   │      │
│ updated_at      TIMESTAMP   │      │
└─────────────────────────────┘      │
          │                           │
          │ N:M                       │
          │                           │
          ▼                           │
┌─────────────────────────────┐      │
│       aoi_tags              │      │
├─────────────────────────────┤      │
│ id              UUID PK     │      │
│ aoi_id          UUID FK     │──────┘
│ tag_name        VARCHAR     │
│ created_at      TIMESTAMP   │
└─────────────────────────────┘
          │
          │ N:1
          │
          ▼
┌─────────────────────────────┐
│         tags                │
├─────────────────────────────┤
│ name            VARCHAR PK  │
│ color           VARCHAR     │
│ created_at      TIMESTAMP   │
└─────────────────────────────┘


┌─────────────────────────────┐
│    user_sessions            │
├─────────────────────────────┤
│ id              UUID PK     │
│ user_id         UUID FK     │
│ token           VARCHAR     │
│ expires_at      TIMESTAMP   │
│ created_at      TIMESTAMP   │
└─────────────────────────────┘


┌─────────────────────────────┐
│    shapefile_imports        │
├─────────────────────────────┤
│ id              UUID PK     │
│ user_id         UUID FK     │
│ filename        VARCHAR     │
│ file_size       BIGINT      │
│ feature_count   INTEGER     │
│ status          VARCHAR     │
│ error_message   TEXT        │
│ created_at      TIMESTAMP   │
│ completed_at    TIMESTAMP   │
└─────────────────────────────┘
```

---

## Table Definitions

### `users`

User accounts table.

```sql
CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           VARCHAR(255) UNIQUE NOT NULL,
  password_hash   VARCHAR(255) NOT NULL,
  name            VARCHAR(255) NOT NULL,
  avatar_url      VARCHAR(500),
  created_at      TIMESTAMP DEFAULT NOW(),
  updated_at      TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
```

**Columns:**
- `id` - Unique user identifier (UUID v4)
- `email` - User email (unique, used for login)
- `password_hash` - Bcrypt hashed password
- `name` - Display name
- `avatar_url` - Profile picture URL (optional)
- `created_at` - Account creation timestamp
- `updated_at` - Last profile update

---

### `aoi_areas`

Areas of Interest table with PostGIS geometry.

```sql
CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE aoi_areas (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name            VARCHAR(255) NOT NULL,
  description     TEXT,
  type            VARCHAR(50) NOT NULL CHECK (type IN ('polygon', 'rectangle', 'marker', 'polyline')),
  geometry        GEOMETRY(Geometry, 4326) NOT NULL,
  properties      JSONB DEFAULT '{}',
  area_sqm        FLOAT GENERATED ALWAYS AS (
    CASE 
      WHEN GeometryType(geometry) IN ('POLYGON', 'MULTIPOLYGON')
      THEN ST_Area(geography(geometry))
      ELSE NULL
    END
  ) STORED,
  perimeter_m     FLOAT GENERATED ALWAYS AS (
    CASE 
      WHEN GeometryType(geometry) IN ('POLYGON', 'MULTIPOLYGON', 'LINESTRING')
      THEN ST_Perimeter(geography(geometry))
      ELSE NULL
    END
  ) STORED,
  bbox            BOX2D GENERATED ALWAYS AS (ST_Envelope(geometry)::BOX2D) STORED,
  created_at      TIMESTAMP DEFAULT NOW(),
  updated_at      TIMESTAMP DEFAULT NOW()
);

-- Spatial index for fast geometry queries
CREATE INDEX idx_aoi_geometry ON aoi_areas USING GIST (geometry);

-- Index for user lookups
CREATE INDEX idx_aoi_user_id ON aoi_areas(user_id);

-- Index for type filtering
CREATE INDEX idx_aoi_type ON aoi_areas(type);

-- Index for bounding box queries
CREATE INDEX idx_aoi_bbox ON aoi_areas USING GIST (bbox);

-- Full-text search on name and description
CREATE INDEX idx_aoi_search ON aoi_areas USING GIN (
  to_tsvector('english', name || ' ' || COALESCE(description, ''))
);
```

**Columns:**
- `id` - Unique AOI identifier
- `user_id` - Foreign key to users table
- `name` - Human-readable name
- `description` - Optional detailed description
- `type` - Geometry type (polygon, rectangle, marker, polyline)
- `geometry` - PostGIS geometry (WGS84, SRID 4326)
- `properties` - Flexible JSON for custom metadata
- `area_sqm` - Computed area in square meters (for polygons)
- `perimeter_m` - Computed perimeter in meters
- `bbox` - Bounding box for quick filtering
- `created_at` - Creation timestamp
- `updated_at` - Last modification timestamp

**Constraints:**
- Geometry must be valid: `ST_IsValid(geometry) = true`
- Type must be one of the allowed values
- User ID must reference valid user

---

### `tags`

Tag definitions for categorizing AOIs.

```sql
CREATE TABLE tags (
  name            VARCHAR(100) PRIMARY KEY,
  color           VARCHAR(7) NOT NULL DEFAULT '#6B7280', -- Hex color
  created_at      TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_tags_name ON tags(name);
```

---

### `aoi_tags`

Many-to-many relationship between AOIs and tags.

```sql
CREATE TABLE aoi_tags (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aoi_id          UUID NOT NULL REFERENCES aoi_areas(id) ON DELETE CASCADE,
  tag_name        VARCHAR(100) NOT NULL REFERENCES tags(name) ON DELETE CASCADE,
  created_at      TIMESTAMP DEFAULT NOW(),
  UNIQUE(aoi_id, tag_name)
);

CREATE INDEX idx_aoi_tags_aoi_id ON aoi_tags(aoi_id);
CREATE INDEX idx_aoi_tags_tag_name ON aoi_tags(tag_name);
```

---

### `user_sessions`

JWT session management.

```sql
CREATE TABLE user_sessions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token           VARCHAR(500) UNIQUE NOT NULL,
  expires_at      TIMESTAMP NOT NULL,
  created_at      TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_sessions_token ON user_sessions(token);
CREATE INDEX idx_sessions_expires_at ON user_sessions(expires_at);

-- Automatic cleanup of expired sessions
CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS void AS $$
BEGIN
  DELETE FROM user_sessions WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;
```

---

### `shapefile_imports`

Track shapefile import jobs.

```sql
CREATE TABLE shapefile_imports (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  filename        VARCHAR(255) NOT NULL,
  file_size       BIGINT NOT NULL,
  feature_count   INTEGER,
  status          VARCHAR(50) NOT NULL DEFAULT 'pending' 
                  CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  error_message   TEXT,
  created_at      TIMESTAMP DEFAULT NOW(),
  completed_at    TIMESTAMP
);

CREATE INDEX idx_imports_user_id ON shapefile_imports(user_id);
CREATE INDEX idx_imports_status ON shapefile_imports(status);
```

---

## Common Queries

### Find AOIs within bounding box

```sql
SELECT id, name, ST_AsGeoJSON(geometry) as geojson
FROM aoi_areas
WHERE user_id = $1
  AND geometry && ST_MakeEnvelope($2, $3, $4, $5, 4326)
ORDER BY created_at DESC
LIMIT 100;
```

### Find AOIs intersecting with another geometry

```sql
SELECT a.id, a.name, ST_AsGeoJSON(a.geometry) as geojson
FROM aoi_areas a
WHERE a.user_id = $1
  AND ST_Intersects(a.geometry, ST_GeomFromGeoJSON($2))
ORDER BY ST_Area(ST_Intersection(a.geometry, ST_GeomFromGeoJSON($2))) DESC;
```

### Search AOIs by name

```sql
SELECT id, name, ST_AsGeoJSON(geometry) as geojson
FROM aoi_areas
WHERE user_id = $1
  AND to_tsvector('english', name || ' ' || COALESCE(description, '')) @@ plainto_tsquery('english', $2)
ORDER BY ts_rank(to_tsvector('english', name), plainto_tsquery('english', $2)) DESC
LIMIT 20;
```

### Get AOIs with tags

```sql
SELECT 
  a.id,
  a.name,
  ST_AsGeoJSON(a.geometry) as geojson,
  array_agg(t.tag_name) as tags
FROM aoi_areas a
LEFT JOIN aoi_tags t ON a.id = t.aoi_id
WHERE a.user_id = $1
GROUP BY a.id, a.name, a.geometry
ORDER BY a.created_at DESC;
```

### Calculate total area by user

```sql
SELECT 
  user_id,
  COUNT(*) as aoi_count,
  SUM(area_sqm) as total_area_sqm,
  SUM(area_sqm) / 1000000 as total_area_sqkm
FROM aoi_areas
WHERE type IN ('polygon', 'rectangle')
GROUP BY user_id;
```

---

## Migrations

### Initial Schema (Migration 001)

```sql
-- migrations/001_initial_schema.sql

BEGIN;

-- Enable PostGIS
CREATE EXTENSION IF NOT EXISTS postgis;

-- Create users table
CREATE TABLE users (...);

-- Create aoi_areas table
CREATE TABLE aoi_areas (...);

-- Create indexes
CREATE INDEX idx_aoi_geometry ON aoi_areas USING GIST (geometry);
...

COMMIT;
```

### Add Tags (Migration 002)

```sql
-- migrations/002_add_tags.sql

BEGIN;

CREATE TABLE tags (...);
CREATE TABLE aoi_tags (...);

COMMIT;
```

---

## Performance Optimization

### Partitioning (for large datasets)

```sql
-- Partition by user_id for multi-tenant isolation
CREATE TABLE aoi_areas (
  ...
) PARTITION BY HASH (user_id);

CREATE TABLE aoi_areas_p0 PARTITION OF aoi_areas
  FOR VALUES WITH (MODULUS 4, REMAINDER 0);

CREATE TABLE aoi_areas_p1 PARTITION OF aoi_areas
  FOR VALUES WITH (MODULUS 4, REMAINDER 1);

-- ... etc
```

### Materialized Views

```sql
-- Pre-compute expensive queries
CREATE MATERIALIZED VIEW mv_user_aoi_stats AS
SELECT 
  user_id,
  COUNT(*) as total_aois,
  SUM(area_sqm) as total_area,
  MIN(created_at) as first_aoi_created,
  MAX(updated_at) as last_aoi_updated
FROM aoi_areas
GROUP BY user_id;

CREATE UNIQUE INDEX ON mv_user_aoi_stats (user_id);

-- Refresh periodically
REFRESH MATERIALIZED VIEW CONCURRENTLY mv_user_aoi_stats;
```

---

## Backup Strategy

```bash
# Dump schema + data
pg_dump -h localhost -U postgres -d aoi_db -F c -f backup.dump

# Restore
pg_restore -h localhost -U postgres -d aoi_db backup.dump

# Dump only schema
pg_dump -h localhost -U postgres -d aoi_db --schema-only -f schema.sql
```

---

## Security

### Row-Level Security (RLS)

```sql
-- Enable RLS
ALTER TABLE aoi_areas ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their own AOIs
CREATE POLICY aoi_user_isolation ON aoi_areas
  FOR ALL
  USING (user_id = current_setting('app.user_id')::uuid);

-- Set user context in application
SET app.user_id = 'uuid-of-current-user';
```

---

## Testing

### Sample Data

```sql
-- Create test user
INSERT INTO users (email, password_hash, name)
VALUES ('test@example.com', '$2b$10$hash...', 'Test User')
RETURNING id;

-- Create test AOI
INSERT INTO aoi_areas (user_id, name, type, geometry)
VALUES (
  'user-uuid',
  'Test Polygon',
  'polygon',
  ST_GeomFromGeoJSON('{
    "type": "Polygon",
    "coordinates": [[[6.7, 51.2], [6.8, 51.2], [6.8, 51.3], [6.7, 51.3], [6.7, 51.2]]]
  }')
);
```

---

For API documentation, see [API_DOCUMENTATION.md](./API_DOCUMENTATION.md).
