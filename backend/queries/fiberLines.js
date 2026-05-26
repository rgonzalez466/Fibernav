const pool = require("../db/postgres");

async function getFiberLines() {
  const sql = `
    SELECT json_build_object(
      'type', 'FeatureCollection',
      'features',
      COALESCE(json_agg(feature), '[]'::json)
    ) AS geojson
    FROM (
      SELECT json_build_object(
        'type', 'Feature',
        'geometry', ST_AsGeoJSON(fs.geom)::json,
        'properties', json_build_object(
          'segment_id', fs.id,
          'line_id', fl.id,
          'line_name', fl.name
        )
      ) AS feature
      FROM fiber_segments fs
      INNER JOIN fiber_lines fl
        ON fs.line_id = fl.id
    ) f;
  `;

  const result = await pool.query(sql);

  return result.rows[0].geojson;
}

module.exports = {
  getFiberLines,
};
