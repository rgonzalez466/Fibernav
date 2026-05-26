const express = require("express");
const router = express.Router();

const { getFiberLines } = require("../queries/fiberLines");

/**
 * @swagger
 * /api/fiber-lines:
 *   get:
 *     summary: Get all fiber segments
 *     responses:
 *       200:
 *         description: GeoJSON fiber segments
 */
router.get("/", async (req, res) => {
  try {
    const data = await getFiberLines();

    res.json(data);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to load fiber lines",
    });
  }
});

module.exports = router;
