import React, { useState } from 'react';
import { Box, Button, TextField, Grid, Paper, Typography } from '@mui/material';
import { createShortUrl } from '../api';

export default function ShortenerPage() {
  const [rows, setRows] = useState([{ url: '', validity: '', shortcode: '' }]);
  const [results, setResults] = useState([]);

  function addRow() {
    if (rows.length >= 5) return;
    setRows([...rows, { url: '', validity: '', shortcode: '' }]);
  }

  function updateRow(i, key, val) {
    const copy = [...rows];
    copy[i][key] = val;
    setRows(copy);
  }

  async function handleSubmit() {
    const outs = [];
    for (const r of rows) {
      if (!r.url) continue;
      try {
        const payload = { url: r.url };
        if (r.validity) payload.validity = parseInt(r.validity, 10);
        if (r.shortcode) payload.shortcode = r.shortcode;
        const resp = await createShortUrl(payload);
        outs.push({ input: r, resp });
        const hist = JSON.parse(sessionStorage.getItem('shorts') || '[]');
        hist.push({ ...resp, originalUrl: r.url });
        sessionStorage.setItem('shorts', JSON.stringify(hist));
      } catch (e) {
        outs.push({ input: r, error: e.response?.data?.error || e.message });
      }
    }
    setResults(outs);
  }

  return (
    <Box p={3}>
      <Typography variant="h5">URL Shortener (up to 5)</Typography>
      <Grid container spacing={2} sx={{ mt: 1 }}>
        {rows.map((r, i) => (
          <Grid item xs={12} key={i}>
            <Paper sx={{ p: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={6}><TextField fullWidth label="Original URL" value={r.url} onChange={e=>updateRow(i,'url',e.target.value)} /></Grid>
                <Grid item xs={3}><TextField fullWidth label="Validity (min)" value={r.validity} onChange={e=>updateRow(i,'validity',e.target.value)} /></Grid>
                <Grid item xs={3}><TextField fullWidth label="Preferred Shortcode" value={r.shortcode} onChange={e=>updateRow(i,'shortcode',e.target.value)} /></Grid>
              </Grid>
            </Paper>
          </Grid>
        ))}
      </Grid>
      <Box mt={2}>
        <Button variant="contained" onClick={addRow} disabled={rows.length>=5}>Add row</Button>
        <Button variant="contained" sx={{ ml: 2 }} onClick={handleSubmit}>Create</Button>
      </Box>

      <Box mt={4}>
        <Typography variant="h6">Results</Typography>
        {results.map((r, idx) => (
          <Paper key={idx} sx={{ p: 2, mt: 1 }}>
            <div>Original: {r.input.url}</div>
            {r.resp ? (
              <div>ShortLink: {r.resp.shortLink} | Expires: {r.resp.expiry}</div>
            ) : (
              <div style={{ color: 'red' }}>Error: {r.error}</div>
            )}
          </Paper>
        ))}
      </Box>
    </Box>
  );
}