import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import CharacterView from './pages/CharacterView';
import DMView from './pages/DMView';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/character/:id" element={<CharacterView />} />
        <Route path="/dm" element={<DMView />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
