const express = require('express');
const router = express.Router();
const { runFullScan } = require('../scanners/funnelScanner');

router.post('/scan', async (req, res) => {
  const { url } = req.body;
  if (!url || !url.startsWith('http')) {
    return res.status(400).json({ error: 'Invalid URL. Must start with http:// or https://' });
  }
  try {
    const result = await runFullScan(url);
    res.json(result);
  } catch (err) {
    console.error('Scan error:', err);
    res.status(500).json({ error: `Scan failed: ${err.message}` });
  }
});

module.exports = router;
