// Database connection pool used for running parameterized queries
const pool = require("../db/postgres");

/**
 * Module: network query helpers
 * Provides lightweight query functions used by the API to fetch
 * fiber segment details and manhole connectivity information.
 */

/**
 * =========================================================
 * SEGMENT DETAILS
 * =========================================================
 */
/**
 * getSegmentDetails
 * Fetch details for a single fiber segment including linked
 * fiber line and the start/end manholes.
 *
 * @param {number} segmentId - ID of the fiber segment to fetch
 * @returns {Promise<Object>} row containing segment, line and manhole info
 */
async function getSegmentDetails(segmentId) {
  // SQL: select segment and related entities. Note: `status` and `owner`
  // fields use simple deterministic mock logic for demo purposes.
  const sql = `
    SELECT

      fs.id AS segment_id,

      fl.id AS line_id,
      fl.name AS line_name,

      mh1.id AS start_manhole_id,
      mh1.code AS start_manhole,

      mh2.id AS end_manhole_id,
      mh2.code AS end_manhole,

      CASE
        WHEN fs.id % 4 = 0 THEN 'maintenance'
        WHEN fs.id % 3 = 0 THEN 'planned'
        WHEN fs.id % 2 = 0 THEN 'full'
        ELSE 'live'
      END AS status,

      CASE
        WHEN fs.id % 5 = 0 THEN 'Others'
        ELSE 'Sptel'
      END AS owner

    FROM fiber_segments fs

    INNER JOIN fiber_lines fl
      ON fs.line_id = fl.id

    INNER JOIN manholes mh1
      ON fs.start_manhole_id = mh1.id

    INNER JOIN manholes mh2
      ON fs.end_manhole_id = mh2.id

    WHERE fs.id = $1
  `;

  const result = await pool.query(sql, [segmentId]);

  return result.rows[0];
}

/**
 * =========================================================
 * MANHOLE CONNECTIVITY
 * pgRouting-style adjacency lookup
 *
 * getManholeConnectivity returns all segments that connect to the
 * provided manhole (either as a start or end). Each row includes
 * the segment, line and the neighboring manholes for easier graph
 * visualization on the client.
 *
 * @param {number} manholeId - ID of the manhole to lookup
 * @returns {Promise<Array>} array of connectivity rows
 */
async function getManholeConnectivity(manholeId) {
  // SQL: find segments where the given manhole is either start or end
  // and include the current manhole's details for convenience.
  const sql = `
    SELECT

      fs.id AS segment_id,

      fl.id AS line_id,
      fl.name AS line_name,

      mh_current.id AS current_manhole_id,
      mh_current.code AS current_manhole,

      mh_start.id AS start_manhole_id,
      mh_start.code AS start_manhole,

      mh_end.id AS end_manhole_id,
      mh_end.code AS end_manhole,

      CASE
        WHEN fs.id % 5 = 0 THEN 'offline'
        WHEN fs.id % 4 = 0 THEN 'maintenance'
        WHEN fs.id % 3 = 0 THEN 'planned'
        WHEN fs.id % 2 = 0 THEN 'live'
        ELSE 'na'
      END AS status

    FROM fiber_segments fs

    INNER JOIN fiber_lines fl
      ON fs.line_id = fl.id

    INNER JOIN manholes mh_start
      ON fs.start_manhole_id = mh_start.id

    INNER JOIN manholes mh_end
      ON fs.end_manhole_id = mh_end.id

    INNER JOIN manholes mh_current
      ON mh_current.id = $1

    WHERE
      fs.start_manhole_id = $1
      OR
      fs.end_manhole_id = $1

    ORDER BY
      fl.name,
      fs.id
  `;

  const result = await pool.query(sql, [manholeId]);

  return result.rows;
}

module.exports = {
  getSegmentDetails,
  getManholeConnectivity,
};
