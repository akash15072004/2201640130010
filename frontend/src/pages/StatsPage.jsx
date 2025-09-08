import React, { useState } from 'react';
import { Box, Typography, Paper, Button } from '@mui/material';
import { getStats } from '../api';

export default function StatsPage() {
  const [list] = useState(() => JSON.parse(sessionStorage.getItem('shorts')||'[]'));
  const [details, setDetails] = useState({});

  async function fetchDetails(shortLink) {
    try {
      const sc = shortLink.split('/').pop();
      const resp = await getStats(sc);
      setDetails(prev=>({ ...prev, [sc]: resp }));
    } catch (e) {
      setDetails(prev=>({ ...prev, [shortLink]: { error: e.response?.data?.error || e.message } }));
    }
  }

  return (
    <Box p={3}>
      <Typography variant="h5">Shortened URLs & Stats</Typography>
      <Box mt={2}>
        {list.length===0 && <div>No created URLs in this session.</div>}
        {list.map((s, idx) => (
          <Paper key={idx} sx={{ p: 2, mt: 1 }}>
            <div><strong>Short:</strong> {s.shortLink}</div>
            <div><strong>Original:</strong> {s.originalUrl}</div>
            <div><strong>Expiry:</strong> {s.expiry}</div>
            <Button sx={{ mt: 1 }} onClick={()=>fetchDetails(s.shortLink)}>Fetch details</Button>
            {details[s.shortLink?.split('/').pop()] && (
              <pre>{JSON.stringify(details[s.shortLink.split('/').pop()], null, 2)}</pre>
            )}
          </Paper>
        ))}
      </Box>
    </Box>
  );
}