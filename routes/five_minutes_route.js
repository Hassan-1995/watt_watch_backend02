const express = require("express");
const { getLast30Minutes } = require("../controllers/five_minutes_controller");

const router = express.Router();

router.get("/user_id/:user_id/device_id/:device_id", getLast30Minutes);

module.exports = router;
