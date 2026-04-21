import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Play, Plus, Star, Clock, Calendar, ChevronLeft, Share2, Sparkles } from 'lucide-react';
import { supabase, type Movie } from '../lib/supabase';
import { getMovieInsights } from '../services/geminiService';

export default function MovieDetail() {
  const { id } = useParams();
  const [movie, setMovie] = React.useState<Movie | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [aiInsight, setAiInsight] = React.useState<string | null>(null);

  React.useEffect(() => {
    async function fetchMovie() {
      if (!id) return;
      try {
        const { data, error } = await supabase
          .from('movies')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw error;
        setMovie(data);
        
        // Fetch AI Insight
        if (data) {
          const insight = await getMovieInsights(data.title, data.description);
          setAiInsight(insight);
        }
      } catch (err) {
        console.error('Error fetching movie:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchMovie();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-cinema-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-cinema-red border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-cinema-black flex flex-col items-center justify-center">
        <h2 className="text-3xl font-display font-bold mb-4">Película no encontrada</h2>
        <Link to="/" className="text-cinema-red hover:underline font-bold">Volver al inicio</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cinema-black pb-20">
      {/* Backdrop Section */}
      <div className="relative h-[60vh] md:h-[75vh] w-full overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={movie.backdrop_url || "https://picsum.photos/seed/backdrop/1920/1080"} 
            alt={movie.title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-linear-to-t from-cinema-black via-cinema-black/60 to-transparent" />
          <div className="absolute inset-0 bg-linear-to-r from-cinema-black/80 via-transparent to-transparent" />
        </div>

        <Link 
          to="/" 
          className="absolute top-28 left-4 md:left-8 flex items-center gap-2 bg-black/40 hover:bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl text-sm font-bold transition-all z-20 group"
        >
          <ChevronLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
          Volver
        </Link>
      </div>

      {/* Content Section */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 -mt-32 relative z-10">
        <div className="flex flex-col md:flex-row gap-8 md:gap-12">
          {/* Poster */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="hidden md:block w-72 shrink-0 rounded-2xl overflow-hidden shadow-2xl shadow-black/60"
          >
            <img 
              src={movie.poster_url || "https://picsum.photos/seed/poster/600/900"} 
              alt={movie.title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </motion.div>

          {/* Info */}
          <div className="flex-1 pt-8 md:pt-32">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h1 className="text-4xl md:text-6xl font-display font-bold mb-4 leading-tight">{movie.title}</h1>
              
              <div className="flex flex-wrap items-center gap-6 mb-8 text-sm font-medium">
                <div className="flex items-center gap-1.5 text-cinema-accent">
                  <Star className="w-5 h-5 fill-current" />
                  <span className="text-lg">{movie.rating}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400 border-l border-white/10 pl-6">
                  <Clock className="w-4 h-4" />
                  <span>{movie.duration} min</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400 border-l border-white/10 pl-6">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(movie.release_date).getFullYear()}</span>
                </div>
              </div>

              <p className="text-lg text-gray-300 mb-10 leading-relaxed max-w-3xl">
                {movie.description}
              </p>

              {aiInsight && (
                <div className="bg-cinema-accent/10 border border-cinema-accent/30 p-6 rounded-2xl mb-10 max-w-3xl">
                  <div className="flex items-center gap-2 mb-2 text-cinema-accent font-bold uppercase text-xs tracking-widest">
                    <Sparkles className="w-4 h-4" />
                    Insight de CineFlow AI
                  </div>
                  <p className="text-sm text-gray-200 italic leading-relaxed">
                    "{aiInsight}"
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-4 items-center">
                <Link 
                  to={`/watch/${movie.id}`}
                  className="flex items-center gap-3 bg-cinema-red hover:bg-red-700 px-10 py-4 rounded-2xl font-bold text-lg transition-all transform hover:scale-105 shadow-xl shadow-cinema-red/20"
                >
                  <Play className="w-6 h-6 fill-current" />
                  Ver Ahora
                </Link>
                <button className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md px-6 py-4 rounded-2xl font-bold transition-all border border-white/5">
                  <Plus className="w-5 h-5" />
                  Añadir a mi lista
                </button>
                <button className="p-4 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-2xl transition-all border border-white/5">
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Cast / Extra Info Section */}
        <section className="mt-20">
          <h2 className="text-2xl font-display font-bold mb-8">Reparto Principal</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="group">
                <div className="aspect-square rounded-full overflow-hidden mb-4 border-2 border-white/5 group-hover:border-cinema-red transition-colors">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=actor${i}`} alt="Actor" referrerPolicy="no-referrer" />
                </div>
                <p className="text-center font-bold text-sm">Actor Name {i}</p>
                <p className="text-center text-xs text-gray-500 mt-1">Character Name</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
