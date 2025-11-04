const express = require('express');
const router = express.Router();
const mapController = require('../controllers/mapController');


router.get('/nodes', mapController.getNodes);
router.get('/edges', mapController.getEdges);
router.post('/path', mapController.getPath);

router.post("/nodes", mapController.createNode);
router.post("/edges", mapController.createEdge);



module.exports = router;