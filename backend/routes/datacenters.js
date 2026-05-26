const express = require("express");
const router = express.Router();

const { getDatacenters } = require("../queries/datacenters");

/**
 * @swagger
 * /api/datacenters:
 *   get:
 *     summary: Get all datacenters
 *     responses:
 *       200:
 *         description: GeoJSON datacenters
 */
router.get("/", async (req, res) => {
  try {
    const data = await getDatacenters();

    res.json(data);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to load datacenters",
    });
  }
});

module.exports = router;
