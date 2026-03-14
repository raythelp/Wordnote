// src/App.tsx
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { LayoutDashboard, BookOpen, PlusCircle, List, BarChart3, Moon, Sun } from 'lucide-react';
import { useState, useEffect } from 'react';
import Dashboard from './pages/Dashboard';
import Study from './pages/Study';
import AddWord from './pages/AddWord';
import WordList from './pages/WordList';
import Statistics from './pages/Statistics';
import { StoreProvider } from './store/useStore';

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark' || 
      (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  return (
    <StoreProvider>
      <Router future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
        <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950 transition-colors">
          {/* Sidebar */}
          <aside className="w-64 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex flex-col">
            <div className="p-6">
              <h1 className="text-xl font-bold tracking-tight">Wordnote</h1>
            </div>

            <nav className="flex-1 px-4 space-y-2 relative">
              <NavItem to="/" icon={<LayoutDashboard size={20} />} label="Dashboard" />
              <NavItem to="/study" icon={<BookOpen size={20} />} label="Study" />
              <NavItem to="/add" icon={<PlusCircle size={20} />} label="Add Word" />
              <NavItem to="/list" icon={<List size={20} />} label="Word List" />
              <NavItem to="/stats" icon={<BarChart3 size={20} />} label="Statistics" />
            </nav>

            <div className="p-4 border-t border-gray-200 dark:border-gray-800">
               <button 
                  onClick={() => setDarkMode(!darkMode)}
                  className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition"
                >
                  {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                  <span>{darkMode ? "Light Mode" : "Dark Mode"}</span>
               </button>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 overflow-y-auto">
            <div className="max-w-4xl mx-auto p-8">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/study" element={<Study />} />
                <Route path="/add" element={<AddWord />} />
                <Route path="/list" element={<WordList />} />
                <Route path="/stats" element={<Statistics />} />
              </Routes>
            </div>
          </main>
        </div>
      </Router>
    </StoreProvider>
  );
}

function NavItem({ to, icon, label }: { to: string, icon: React.ReactNode, label: string }) {
  return (
    <NavLink 
      to={to} 
      className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400 font-medium' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'}`}
    >
      {icon}
      <span>{label}</span>
    </NavLink>
  );
}

export default App;