const express = require("express");

const router = express.Router();

const {
  getSegmentDetails,
  getManholeConnectivity,
} = require("../queries/network");

/**
 * =========================================================
 * GET SEGMENT DETAILS
 * =========================================================
 */

/**
 * @swagger
 * /api/network/segment/{id}:
 *   get:
 *     summary: Get segment details by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Segment identifier
 *     responses:
 *       200:
 *         description: GeoJSON segment details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               description: GeoJSON Feature
 */

router.get("/segment/:id", async (req, res) => {
  try {
    const segmentId = parseInt(req.params.id);

    const data = await getSegmentDetails(segmentId);

    if (!data) {
      return res.status(404).json({
        error: "Segment not found",
      });
    }

    res.json(data);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to load segment details",
    });
  }
});

/**
 * =========================================================
 * GET MANHOLE CONNECTIVITY
 * =========================================================
 */
/**
 * @swagger
 * /api/network/manhole/{id}:
 *   get:
 *     summary: Get manhole connectivity by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Manhole identifier
 *     responses:
 *       200:
 *         description: GeoJSON manhole connectivity details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               description: GeoJSON FeatureCollection of connected segments
 */

router.get("/manhole/:id", async (req, res) => {
  try {
    const manholeId = parseInt(req.params.id);

    const data = await getManholeConnectivity(manholeId);

    res.json(data);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to load manhole connectivity",
    });
  }
});

module.exports = router;
