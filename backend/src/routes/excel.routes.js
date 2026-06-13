const express = require('express');
const upload = require('../middleware/upload.middleware');
const { uploadExcel } = require('../controllers/excel.controller');

const router = express.Router();

router.post('/upload', upload.single('excel'), uploadExcel);

module.exports = router;
