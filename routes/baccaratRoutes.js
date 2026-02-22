var express = require('express');
var router = express.Router();

var baccaratControllers = require('@/controllers/baccaratControllers.js');

router.get('/', baccaratControllers.getBaccarat);

module.exports = router;
