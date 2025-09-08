const express = require("express");
const { getTodays } = require("../controllers/hourly_controller");

const router = express.Router();

router.get("/user_id/:user_id/device_id/:device_id", getTodays);

module.exports = router;
