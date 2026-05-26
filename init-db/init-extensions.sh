FROM postgres:17

# Install PostGIS, pgrouting, and pgvector directly from packages
RUN apt-get update && apt-get install -y --no-install-recommends \
    postgresql-17-postgis-3 \
    postgresql-17-postgis-3-scripts \
    postgresql-17-pgrouting \
    postgresql-17-pgvector \
    && rm -rf /var/lib/apt/lists/*

# Clean up build tools to keep the image slim
RUN apt-get purge -y
