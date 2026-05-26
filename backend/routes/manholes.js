const express = require("express");
const router = express.Router();

const { getManholes } = require("../queries/manholes");

/**
 * @swagger
 * /api/manholes:
 *   get:
 *     summary: Get all manholes
 *     responses:
 *       200:
 *         description: GeoJSON manholes
 */
router.get("/", async (req, res) => {
  try {
    const data = await getManholes();

    res.json(data);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to load manholes",
    });
  }
});

module.exports = router;
