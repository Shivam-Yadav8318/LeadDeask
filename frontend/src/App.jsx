import { Routes, Route } from 'react-router-dom';
import SideRail from './components/SideRail.jsx';
import Landing from './pages/Landing.jsx';
import Admin from './pages/Admin.jsx';
import './App.css';

export default function App() {
  return (
    <div className="app-shell">
      <SideRail />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </main>
    </div>
  );
}
