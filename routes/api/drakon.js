var express = require('express');

var router = express.Router();

// Placeholder webhook endpoint to prevent missing route crashes.
router.post('/', function(req, res) {
    res.status(200).json({ ok: true });
});

router.get('/', function(req, res) {
    res.status(200).send('OK');
});

module.exports = router;
