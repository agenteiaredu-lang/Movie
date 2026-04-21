import React from 'react';
import { motion } from 'motion/react';
import { supabase, type Movie } from '../lib/supabase';
import { Plus, Film, Users, TrendingUp, Search, MoreVertical, Edit2, Trash2 } from 'lucide-react';

export default function Admin() {
  const [movies, setMovies] = React.useState<Movie[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [showAddModal, setShowAddModal] = React.useState(false);

  // Form State
  const [newMovie, setNewMovie] = React.useState({
    title: '',
    description: '',
    release_date: new Date().toISOString().split('T')[0],
    duration: 120,
    poster_url: '',
    backdrop_url: '',
    rating: 8.5,
    status: 'draft' as const
  });

  const handleAddMovie = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from('movies').insert([newMovie]);
      if (error) throw error;
      setShowAddModal(false);
      fetchMovies();
      setNewMovie({
        title: '',
        description: '',
        release_date: new Date().toISOString().split('T')[0],
        duration: 120,
        poster_url: '',
        backdrop_url: '',
        rating: 8.5,
        status: 'draft'
      });
    } catch (err) {
      alert('Error al añadir película');
      console.error(err);
    }
  };

  const stats = [
    { label: 'Películas Totales', value: movies.length.toString(), icon: Film, color: 'text-blue-500' },
    { label: 'Usuarios Activos', value: '2,543', icon: Users, color: 'text-green-500' },
    { label: 'Visualizaciones (Hoy)', value: '12.4k', icon: TrendingUp, color: 'text-cinema-red' },
  ];

  React.useEffect(() => {
    fetchMovies();
  }, []);

  async function fetchMovies() {
    try {
      const { data, error } = await supabase
        .from('movies')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMovies(data || []);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="pt-28 pb-12 px-4 md:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-display font-bold">Panel de Administración</h1>
          <p className="text-gray-400 mt-1 text-sm">Gestiona tu catálogo de contenido y analiza el rendimiento.</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-cinema-red hover:bg-red-700 px-6 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-cinema-red/20"
        >
          <Plus className="w-5 h-5" />
          Nueva Película
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-cinema-gray/40 backdrop-blur-xl border border-white/10 p-6 rounded-2xl"
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl bg-black/50 ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-400 font-medium uppercase tracking-wider">{stat.label}</p>
                <p className="text-3xl font-display font-bold">{stat.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Content Table */}
      <div className="bg-cinema-gray/40 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden mb-8">
        <div className="p-6 border-b border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-lg font-bold">Catálogo de Películas</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input 
              type="text" 
              placeholder="Buscar películas..." 
              className="bg-black/40 border border-white/10 pl-10 pr-4 py-2 rounded-lg text-sm focus:ring-1 focus:ring-cinema-red outline-none transition-all w-full md:w-64"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-black/40 text-xs font-bold uppercase tracking-wider text-gray-400">
              <tr>
                <th className="px-6 py-4">Película</th>
                <th className="px-6 py-4">Estado</th>
                <th className="px-6 py-4">Lanzamiento</th>
                <th className="px-6 py-4">Rating</th>
                <th className="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    <p>Cargando catálogo...</p>
                  </td>
                </tr>
              ) : movies.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    <p>No hay películas registradas.</p>
                  </td>
                </tr>
              ) : (
                movies.map((movie) => (
                  <tr key={movie.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <img 
                          src={movie.poster_url || `https://picsum.photos/seed/${movie.title}/100/150`} 
                          alt="" 
                          className="w-10 h-14 object-cover rounded shadow-lg shadow-black/40"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <p className="font-bold text-sm">{movie.title}</p>
                          <p className="text-xs text-gray-500">{movie.duration} min</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        movie.status === 'published' ? 'bg-green-500/10 text-green-500' : 
                        movie.status === 'draft' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-gray-500/10 text-gray-500'
                      }`}>
                        {movie.status === 'published' ? 'Publicada' : 'Borrador'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {new Date(movie.release_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-cinema-accent font-bold text-sm">
                        <span>{movie.rating || '0.0'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-red-500 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Movie Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative bg-cinema-gray border border-white/10 w-full max-w-2xl rounded-3xl p-8 max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <h2 className="text-2xl font-display font-bold mb-6">Añadir Nueva Película</h2>
            <form onSubmit={handleAddMovie} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400 uppercase tracking-widest text-[10px]">Título</label>
                  <input 
                    type="text" 
                    required 
                    value={newMovie.title}
                    onChange={e => setNewMovie({...newMovie, title: e.target.value})}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:ring-1 focus:ring-cinema-red transition-all" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400 uppercase tracking-widest text-[10px]">Fecha de Lanzamiento</label>
                  <input 
                    type="date" 
                    required 
                    value={newMovie.release_date}
                    onChange={e => setNewMovie({...newMovie, release_date: e.target.value})}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:ring-1 focus:ring-cinema-red transition-all" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400 uppercase tracking-widest text-[10px]">Duración (min)</label>
                  <input 
                    type="number" 
                    required 
                    value={newMovie.duration}
                    onChange={e => setNewMovie({...newMovie, duration: parseInt(e.target.value)})}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:ring-1 focus:ring-cinema-red transition-all" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400 uppercase tracking-widest text-[10px]">Rating Inicial</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    value={newMovie.rating}
                    onChange={e => setNewMovie({...newMovie, rating: parseFloat(e.target.value)})}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:ring-1 focus:ring-cinema-red transition-all" 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-400 uppercase tracking-widest text-[10px]">Descripción</label>
                <textarea 
                  rows={3} 
                  required 
                  value={newMovie.description}
                  onChange={e => setNewMovie({...newMovie, description: e.target.value})}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:ring-1 focus:ring-cinema-red transition-all" 
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400 uppercase tracking-widest text-[10px]">URL Poster</label>
                  <input 
                    type="url" 
                    value={newMovie.poster_url}
                    onChange={e => setNewMovie({...newMovie, poster_url: e.target.value})}
                    placeholder="https://..."
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:ring-1 focus:ring-cinema-red transition-all" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400 uppercase tracking-widest text-[10px]">URL Backdrop (Fondo)</label>
                  <input 
                    type="url" 
                    value={newMovie.backdrop_url}
                    onChange={e => setNewMovie({...newMovie, backdrop_url: e.target.value})}
                    placeholder="https://..."
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:ring-1 focus:ring-cinema-red transition-all" 
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-white/5 hover:bg-white/10 py-3 rounded-xl font-bold transition-all border border-white/5"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="flex-1 bg-cinema-red hover:bg-red-700 py-3 rounded-xl font-bold transition-all shadow-lg shadow-cinema-red/20"
                >
                  Guardar Película
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
