const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");

const swaggerSpec = require("./swagger");

const datacenterRoutes = require("./routes/datacenters");
const manholeRoutes = require("./routes/manholes");
const fiberLineRoutes = require("./routes/fiberLines");

const networkRoutes = require('./routes/network');


const app = express();

app.use(cors());
app.use(express.json());

app.set("view engine", "ejs");

app.use(express.static("public"));

app.use("/swagger", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use("/api/network", networkRoutes);

app.use("/api/datacenters", datacenterRoutes);
app.use("/api/manholes", manholeRoutes);
app.use("/api/fiber-lines", fiberLineRoutes);

app.get("/", async (req, res) => {
  res.render("index");
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
