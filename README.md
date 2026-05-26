# Fiber Infrastructure Planner

A web-based GIS visualization platform for telecom fiber optic infrastructure using:

- PostgreSQL
- PostGIS
- pgRouting
- pgVector
- Node.js
- Express
- Leaflet
- OpenStreetMap

The platform visualizes:

- Datacenters
- Manholes
- Fiber optic segments
- Fiber optic lines
- Fiber connectivity relationships

---

# Features

## GIS Features

- Render datacenters as map markers
- Render manholes as network nodes
- Render fiber optic segments as LineStrings
- Distinct color per fiber line
- Dynamic layer toggles
- Manhole intersection detection
- Spatial indexing using PostGIS

---

## Network Features

- pgRouting-compatible topology
- Edge-based network model
- Fiber segment metadata popups
- Manhole adjacency exploration
- Fiber line grouping
- Multi-line intersection handling

---

# Technology Stack

| Component | Technology |
|---|---|
| Database | PostgreSQL |
| Spatial Engine | PostGIS |
| Routing Engine | pgRouting |
| Vector Support | pgVector |
| Backend API | Node.js + Express |
| Frontend Map | Leaflet |
| Basemap | OpenStreetMap |
| API Documentation | Swagger |

---

# Project Structure

```text
project-root/
├── backend/
│   ├── db/
│   │   └── postgres.js
│   ├── queries/
│   │   ├── datacenters.js
│   │   ├── manholes.js
│   │   ├── fiberLines.js
│   │   └── network.js
│   ├── routes/
│   │   ├── datacenters.js
│   │   ├── manholes.js
│   │   ├── fiberLines.js
│   │   └── network.js
│   ├── public/
│   │   ├── app.js
│   │   ├── index.ejs
│   │   └── styles.css
│   ├── swagger.js
│   ├── server.js
│   └── package.json
│
├── docker-compose.yml
├── fiberplanner.sql
└── README.md
```

---

# Database ERD

```mermaid
erDiagram

    DATACENTERS {
        int id PK
        varchar name
        geometry geom
    }

    MANHOLES {
        int id PK
        varchar code
        geometry geom
    }

    FIBER_LINES {
        int id PK
        varchar name
    }

    FIBER_SEGMENTS {
        int id PK
        int line_id FK
        int start_manhole_id FK
        int end_manhole_id FK
        bigint source
        bigint target
        numeric length_m
        geometry geom
    }

    FIBER_LINE_TERMINATIONS {
        int line_id PK,FK
        int datacenter_id FK
    }

    FIBER_LINES ||--o{ FIBER_SEGMENTS : contains

    MANHOLES ||--o{ FIBER_SEGMENTS : start_manhole
    MANHOLES ||--o{ FIBER_SEGMENTS : end_manhole

    DATACENTERS ||--o{ FIBER_LINE_TERMINATIONS : terminates
    FIBER_LINES ||--|| FIBER_LINE_TERMINATIONS : terminates_at
```

---

# Spatial Model

## Datacenters

- Stored as `POINT`
- Represents network termination facilities

---

## Manholes

- Stored as `POINT`
- Represents underground fiber access nodes

---

## Fiber Segments

- Stored as `LINESTRING`
- Represents physical fiber cable sections between two manholes
- pgRouting edge-compatible

---

## Fiber Lines

- Logical grouping of multiple fiber segments

---

# pgRouting Model

The schema supports:

- `pgr_dijkstra`
- `pgr_astar`
- `pgr_connectedComponents`
- `pgr_ksp`

using:

```sql
source
target
```

columns in `fiber_segments`.

---

# API Endpoints

| Endpoint | Description |
|---|---|
| `/api/datacenters` | GeoJSON datacenters |
| `/api/manholes` | GeoJSON manholes |
| `/api/fiber-lines` | GeoJSON fiber segments |
| `/api/network/segment/:id` | Fiber segment metadata |
| `/api/network/manhole/:id` | Manhole adjacency view |
| `/api-docs` | Swagger UI |

---

# Example Fiber Segment Popup

```text
Fiber Line: FIBER-LINE-A
Segment ID: 12
Path: MH-01 ⇄ MH-07
Owner: Sptel
Status: live
```

---

# Example Manhole Connectivity

```text
MH-07

Line A
MH-01 ⇄ MH-07
MH-07 ⇄ MH-08

Line B
MH-07 ⇄ MH-15
```

---

# Running the Platform

## Database Setup (PostgreSQL + PostGIS)

See the detailed instructions in [init-db/README.md](init-db/README.md).

Quick start:

1. Prerequisite: install Docker Desktop and verify with `docker --version`.

2. Pull the PostgreSQL 17 image:

```bash
docker pull postgres:17
```

3. Make the initialization script executable (project root or `init-db`):

```bash
chmod +x init-extension.sh
```

4. Build and start the services:

```bash
docker compose up -d --build
```

5. Connect to the running container (replace `<container_name>`):

```bash
docker exec -it <container_name> psql -U postgres
```

6. Inside the database, enable required extensions:

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pgrouting;
```

7. Initialize schema and seed data (from the project root):

```bash
docker exec -i <container_name> psql -U postgres -d your_database < init-db.sql
docker exec -i <container_name> psql -U postgres -d your_database < init-db2.sql
```

After these steps the database is ready for the application.

---

## Start Backend

```bash
cd backend
npm install
npm start
```

---

## Open Browser

```text
http://localhost:3000
```

---

# Swagger API Docs

```text
http://localhost:3000/api-docs
```

---

# Example pgRouting Query

## Shortest Path Between Two Manholes

```sql
SELECT *
FROM pgr_dijkstra(
    '
    SELECT
        id,
        source,
        target,
        length_m AS cost
    FROM fiber_segments
    ',
    1,
    21,
    directed := false
);
```

---

# Spatial Indexes

```sql
CREATE INDEX idx_datacenters_geom
ON datacenters
USING GIST (geom);

CREATE INDEX idx_manholes_geom
ON manholes
USING GIST (geom);

CREATE INDEX idx_fiber_segments_geom
ON fiber_segments
USING GIST (geom);
```

---

# Future Enhancements

- True shortest-path routing
- Fiber capacity analytics
- Real-time outage simulation
- Vector tiles
- WebGL rendering
- Multi-tenant support
- Fiber splice modeling
- OTDR integration
- AI-assisted route planning
- Capacity heatmaps

---

# License

Internal engineering prototype.