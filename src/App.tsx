import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { Home } from './pages/Home';
import Login from './pages/Login';
import Admin from './pages/Admin';
import MovieDetail from './pages/MovieDetail';

// Placeholder pages for setup
const Watch = () => <div className="pt-24 px-8 bg-black min-h-screen">Video Player Placeholder</div>;

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-cinema-black text-white selection:bg-cinema-red selection:text-white font-sans">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/movie/:id" element={<MovieDetail />} />
            <Route path="/watch/:id" element={<Watch />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/login" element={<Login />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
