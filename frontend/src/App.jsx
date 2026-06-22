import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Create from './pages/Create';
import Browse from './pages/Browse';
import { Home } from './pages/Home';
import { Link } from 'react-router-dom';
export default function App() {
  return (
    <BrowserRouter>
      {/* Tutaj możesz wrzucić elementy, które mają być widoczne na KAŻDEJ podstronie, np. stały Navbar */}
      <nav className="bitcount-prop-single-regular text-3xl bg-gray-800 p-2 text-white border-b border-gray-700 items-center justify-center">
        <div className='flex flex-row items-center justify-center'>
          <img src='/hold.png' className='pr-2 transform scale-125'/>
          <Link to='/'>SprayBin.com</Link>
        </div>
      </nav>

      {/* Kontener na podstrony */}
      <div className="min-h-screen bg-gray-900 text-white">
        <Routes>
          {/* Główna strona: localhost:5173/ */}
          <Route path="/" element={<Home />} />
          <Route path="/create/:wallId" element={<Create />} />
          {/* Dynamiczna strona bouldera: localhost:5173/b/123 */}
          {/* Dwukropek oznacza zmienną, którą wyciągamy przez useParams() */}
          <Route path="/boulder/:boulderid" element={<Browse />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}