const pool = require("../db/postgres");

async function getDatacenters() {
  const sql = `
    SELECT json_build_object(
      'type', 'FeatureCollection',
      'features',
      COALESCE(json_agg(feature), '[]'::json)
    ) AS geojson
    FROM (
      SELECT json_build_object(
        'type', 'Feature',
        'geometry', ST_AsGeoJSON(geom)::json,
        'properties', json_build_object(
          'id', id,
          'name', name
        )
      ) AS feature
      FROM datacenters
    ) f;
  `;

  const result = await pool.query(sql);

  return result.rows[0].geojson;
}

module.exports = {
  getDatacenters,
};
