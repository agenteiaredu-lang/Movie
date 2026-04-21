import React from 'react';
import { motion } from 'motion/react';
import { Play, Info, Plus, Star, ChevronRight } from 'lucide-react';
import { supabase, type Movie } from '../lib/supabase';
import { Link } from 'react-router-dom';

export function Home() {
  const [heroMovie, setHeroMovie] = React.useState<Movie | null>(null);
  const [trending, setTrending] = React.useState<Movie[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function fetchData() {
      try {
        const { data: movies, error } = await supabase
          .from('movies')
          .select('*')
          .eq('status', 'published')
          .order('created_at', { ascending: false });

        if (error) throw error;

        if (movies && movies.length > 0) {
          setHeroMovie(movies[0]);
          setTrending(movies.slice(1, 7));
        }
      } catch (err) {
        console.error('Error fetching movies:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-cinema-black flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-cinema-red border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="pb-20">
      {/* Hero Section */}
      {heroMovie ? (
        <section className="relative h-[90vh] w-full overflow-hidden">
          <div className="absolute inset-0">
            <img 
              src={heroMovie.backdrop_url || "https://picsum.photos/seed/movie/1920/1080"} 
              alt={heroMovie.title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-linear-to-r from-cinema-black via-cinema-black/40 to-transparent" />
            <div className="absolute inset-0 bg-linear-to-t from-cinema-black via-transparent to-transparent" />
          </div>

          <div className="relative h-full max-w-7xl mx-auto px-4 md:px-8 flex flex-col justify-center gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-2xl"
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="flex items-center gap-1 bg-cinema-accent/20 text-cinema-accent px-2.5 py-0.5 rounded text-xs font-bold uppercase tracking-wider">
                  <Star className="w-3 h-3 fill-current" />
                  Popular
                </span>
                <span className="text-gray-400 text-sm font-medium">
                  {new Date(heroMovie.release_date).getFullYear()} • {heroMovie.duration} min
                </span>
              </div>
              <h1 className="text-5xl md:text-7xl font-display font-bold mb-4 leading-tight">
                {heroMovie.title}
              </h1>
              <p className="text-lg text-gray-300 mb-8 line-clamp-3 leading-relaxed">
                {heroMovie.description}
              </p>
              <div className="flex flex-wrap gap-4">
                <Link 
                  to={`/watch/${heroMovie.id}`}
                  className="flex items-center gap-2 bg-white text-black hover:bg-gray-200 px-8 py-3 rounded-full font-bold transition-all transform hover:scale-105"
                >
                  <Play className="w-5 h-5 fill-current" />
                  Ver Ahora
                </Link>
                <Link 
                  to={`/movie/${heroMovie.id}`}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md px-8 py-3 rounded-full font-bold transition-all"
                >
                  <Info className="w-5 h-5" />
                  Más Info
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      ) : (
        <section className="h-[60vh] flex flex-col items-center justify-center text-center px-4">
           <h2 className="text-4xl font-display font-bold mb-4">Empieza tu aventura</h2>
           <p className="text-gray-400 max-w-md">No hay películas publicadas todavía. Conéctate a Supabase y añade contenido desde el panel de administración.</p>
        </section>
      )}

      {/* Trending Section */}
      {trending.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 md:px-8 -mt-20 relative z-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-display font-bold">Tendencias</h2>
            <Link to="/movies" className="flex items-center gap-1 text-sm text-cinema-red hover:underline font-semibold">
              Ver todo <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {trending.map((movie, index) => (
              <motion.div
                key={movie.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="group relative aspect-[2/3] rounded-xl overflow-hidden cursor-pointer"
              >
                <img 
                  src={movie.poster_url || `https://picsum.photos/seed/${movie.title}/400/600`}
                  alt={movie.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 movie-card-gradient opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                  <h3 className="font-bold text-sm line-clamp-2 mb-1">{movie.title}</h3>
                  <div className="flex items-center gap-2 text-[10px] text-gray-300 font-medium">
                    <span>{new Date(movie.release_date).getFullYear()}</span>
                    <span>•</span>
                    <span className="flex items-center gap-0.5 text-cinema-accent">
                      <Star className="w-2.5 h-2.5 fill-current" />
                      {heroMovie?.rating}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
