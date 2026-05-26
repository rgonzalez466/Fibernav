# PostgreSQL Database Setup Instructions

## Prerequisites

### 1. Install Docker
Download and install Docker from https://www.docker.com/products/docker-desktop

Verify installation:
```bash
docker --version
```

## Step-by-Step Setup

### 2. Download PostgreSQL 17 Container Image
```bash
docker pull postgres:17
```

### 3. Add Execute Permission to init-extension.sh
```bash
chmod +x init-extension.sh
```

### 4. Build and Start Services with Docker Compose
```bash
docker compose up -d --build
```

This command will:
- Build the Docker images
- Start the PostgreSQL container in detached mode
- Initialize the database

### 5. Connect to the Database

**Option A: Using pgAdmin (Web UI)**
- Open your browser and navigate to `http://localhost:5050`
- Login with pgAdmin credentials
- Add a new server connection to PostgreSQL

**Option B: Using Console (Command Line)**
```bash
docker exec -it <container_name> psql -U postgres
```

### 6. Add Required Extensions
Once connected to the database, execute the following commands:

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pgrouting;
```

### 7. Initialize Database Schema
Execute the initialization scripts in order:

```bash
docker exec -i <container_name> psql -U postgres -d your_database < init-db.sql
docker exec -i <container_name> psql -U postgres -d your_database < init-db2.sql
```

Or if connected via pgAdmin/console, use the SQL editor to run both scripts.

## ✅ Database is Ready!

Your PostgreSQL database is now fully configured with all required extensions and schema. You can connect your application and start using the database.

## Troubleshooting

- **Container won't start**: Check Docker is running and ports aren't in use
- **Extension errors**: Ensure PostgreSQL 17 image is pulled correctly
- **Connection refused**: Verify container is running: `docker ps`
