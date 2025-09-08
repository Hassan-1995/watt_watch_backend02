const express = require("express");
const { getCurrentMonth } = require("../controllers/daily_controller");

const router = express.Router();

router.get("/user_id/:user_id/device_id/:device_id", getCurrentMonth);

module.exports = router;
