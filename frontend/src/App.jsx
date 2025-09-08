import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import ShortenerPage from './pages/ShortenerPage';
import StatsPage from './pages/StatsPage';
import { AppBar, Toolbar, Button } from '@mui/material';

export default function App(){
  return (
    <BrowserRouter>
      <AppBar position="static">
        <Toolbar>
          <Button component={Link} to="/">Shorten</Button>
          <Button component={Link} to="/stats">Stats</Button>
        </Toolbar>
      </AppBar>
      <Routes>
        <Route path="/" element={<ShortenerPage/>} />
        <Route path="/stats" element={<StatsPage/>} />
      </Routes>
    </BrowserRouter>
  );
}