import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { channelsService, type Channel } from '../../services/insforge';
import { Search as SearchIcon, Play, Heart, Loader2, X, Tv } from 'lucide-react';
import { useFavorites } from '../../context/FavoritesContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    const searchChannels = async () => {
      if (!query.trim()) {
        setResults([]);
        return;
      }

      setLoading(true);
      try {
        const data = await channelsService.search(query);
        setResults(data);
      } catch (error) {
        console.error('Error searching:', error);
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(searchChannels, 300);
    return () => clearTimeout(debounce);
  }, [query]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { scale: 0.9, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: { duration: 0.3 }
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between mb-2 px-1">
         <h2 className="text-2xl font-black tracking-tight text-white flex items-center gap-3">
          <SearchIcon className="w-6 h-6 text-blue-500" />
          Search
        </h2>
      </div>
      
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative group"
      >
        <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl blur opacity-20 group-focus-within:opacity-40 transition duration-500" />
        <div className="relative">
          <SearchIcon className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-blue-400 transition-colors" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search channels..."
            className="w-full pl-14 pr-12 py-5 glass-dark rounded-2xl border border-white/5 focus:border-blue-500/50 outline-none transition-all placeholder:text-gray-600 text-gray-100 font-medium"
          />
          <AnimatePresence>
            {query && (
              <motion.button
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                onClick={() => setQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-gray-400 hover:text-white transition-colors border border-white/10"
              >
                <X className="w-4 h-4" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <div className="min-h-[40vh]">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-blue-400">
            <Loader2 className="w-10 h-10 animate-spin mb-4" />
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-50 text-center">Aura is searching</p>
          </div>
        ) : query && results.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 glass-dark rounded-[2.5rem] border border-white/5"
          >
            <div className="w-20 h-20 bg-white/5 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
               <SearchIcon className="w-8 h-8 text-gray-700" />
            </div>
            <p className="text-gray-400 font-bold text-lg">No results for "{query}"</p>
            <p className="text-gray-600 text-xs mt-2 uppercase tracking-widest">Try another search term</p>
          </motion.div>
        ) : results.length > 0 ? (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 gap-5"
          >
            {results.map((channel) => (
              <motion.div
                key={channel.id}
                variants={itemVariants}
                className="group glass-dark rounded-[2rem] overflow-hidden border border-white/5 hover:border-blue-500/30 transition-all duration-500"
              >
                <div
                  className="relative aspect-video overflow-hidden cursor-pointer"
                  onClick={() => navigate(`/player/${channel.id}`)}
                >
                  {channel.logo_url ? (
                    <img
                      src={channel.logo_url}
                      alt={channel.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-900/50 text-gray-800">
                      <Tv className="w-10 h-10" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center scale-75 group-hover:scale-100 transition-transform shadow-xl shadow-blue-500/30">
                      <Play className="w-6 h-6 text-white fill-white translate-x-0.5" />
                    </div>
                  </div>
                </div>
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0" onClick={() => navigate(`/player/${channel.id}`)}>
                    <h4 className="font-bold text-sm text-gray-100 truncate group-hover:text-blue-400 transition-colors tracking-tight">
                      {channel.name}
                    </h4>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(channel.id);
                    }}
                    className="p-1.5"
                  >
                    <Heart
                      className={`w-4 h-4 transition-all duration-300 ${
                        isFavorite(channel.id) ? 'fill-red-500 text-red-500 scale-110' : 'text-gray-600 hover:text-white'
                      }`}
                    />
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 text-gray-600"
          >
            <div className="glass-dark w-20 h-20 rounded-[2rem] flex items-center justify-center mx-auto mb-6 border border-white/5">
              <SearchIcon className="w-8 h-8 text-gray-800" />
            </div>
            <p className="text-lg font-bold text-gray-400">Search AuraTV</p>
            <p className="text-[10px] uppercase tracking-[0.3em] mt-2 font-bold opacity-40">Global Discovery Engine</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
