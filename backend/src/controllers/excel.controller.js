const { parseExcel } = require('../services/excel.service');

async function uploadExcel(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No se recibió ningún archivo.' });
    }
    const result = parseExcel(req.file.buffer);
    res.json({ ok: true, ...result });
  } catch (err) {
    res.status(422).json({ ok: false, error: err.message });
  }
}

module.exports = { uploadExcel };
