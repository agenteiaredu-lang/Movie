import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Play, Search, User, Menu, X, LogOut, Shield } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export function Navbar() {
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [user, setUser] = React.useState<any>(null);
  const navigate = useNavigate();

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener('scroll', handleScroll);
    
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'glass-nav py-3' : 'bg-transparent py-5'}`}>
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-cinema-red p-1.5 rounded-lg">
              <Play className="w-6 h-6 fill-white text-white" />
            </div>
            <span className="text-2xl font-display font-bold tracking-tighter">
              CINE<span className="text-cinema-red">FLOW</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-300">
            <Link to="/" className="hover:text-white transition-colors">Inicio</Link>
            <Link to="/movies" className="hover:text-white transition-colors">Películas</Link>
            <Link to="/series" className="hover:text-white transition-colors">Series</Link>
            <Link to="/my-list" className="hover:text-white transition-colors">Mi Lista</Link>
          </div>
        </div>

        <div className="flex items-center gap-5">
          <button className="text-gray-300 hover:text-white transition-colors">
            <Search className="w-5 h-5" />
          </button>
          
          {user ? (
            <div className="flex items-center gap-4">
              <Link to="/admin" title="Panel de Administración" className="text-gray-300 hover:text-white transition-colors">
                <Shield className="w-5 h-5" />
              </Link>
              <button 
                onClick={handleLogout}
                className="text-gray-300 hover:text-white transition-colors"
                title="Cerrar Sesión"
              >
                <LogOut className="w-5 h-5" />
              </button>
              <div className="w-8 h-8 rounded-full bg-cinema-gray border border-white/20 flex items-center justify-center overflow-hidden">
                <img 
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} 
                  alt="Avatar"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          ) : (
            <Link 
              to="/login"
              className="bg-cinema-red hover:bg-red-700 px-5 py-2 rounded-full text-sm font-semibold transition-all"
            >
              Iniciar Sesión
            </Link>
          )}

          <button 
            className="md:hidden text-white"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-cinema-black/95 border-b border-white/10 p-6 flex flex-col gap-4 animate-in fade-in slide-in-from-top-4">
          <Link to="/" className="text-lg font-medium">Inicio</Link>
          <Link to="/movies" className="text-lg font-medium">Películas</Link>
          <Link to="/series" className="text-lg font-medium">Series</Link>
          <Link to="/my-list" className="text-lg font-medium">Mi Lista</Link>
        </div>
      )}
    </nav>
  );
}
