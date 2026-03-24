import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { channelsService, type Channel } from '../../services/insforge';
import { Play, Heart, Loader2, Tv, Sparkles } from 'lucide-react';
import { useFavorites } from '../../context/FavoritesContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function FavoritesPage() {
  const [favoriteChannels, setFavoriteChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { favorites, removeFavorite } = useFavorites();

  useEffect(() => {
    const fetchFavorites = async () => {
      if (favorites.length === 0) {
        setFavoriteChannels([]);
        setLoading(false);
        return;
      }

      try {
        const allChannels = await channelsService.getAll();
        const filtered = allChannels.filter((c) => favorites.includes(c.id));
        setFavoriteChannels(filtered);
      } catch (error) {
        console.error('Error fetching favorites:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, [favorites]);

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
      transition: { type: 'spring' as const, bounce: 0.4 }
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-blue-400">
        <Loader2 className="w-10 h-10 animate-spin mb-4" />
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-50">Syncing Vault</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      <div className="flex items-center justify-between mb-2 px-1">
        <h2 className="text-2xl font-black tracking-tight text-white flex items-center gap-3">
          <Heart className="w-6 h-6 text-red-500 fill-red-500/20" />
          My Favorites
        </h2>
        {favoriteChannels.length > 0 && (
          <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 px-3 py-1.5 rounded-full border border-blue-500/20 uppercase tracking-widest">
            {favoriteChannels.length} Channels
          </span>
        )}
      </div>

      <AnimatePresence mode="popLayout">
        {favoriteChannels.length === 0 ? (
          <motion.div 
            key="empty-state"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-24 glass-dark rounded-[3rem] border border-white/5 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-b from-blue-600/5 to-transparent pointer-events-none" />
            <div className="relative z-10">
              <div className="w-24 h-24 bg-white/5 rounded-[2.5rem] flex items-center justify-center mx-auto mb-6 border border-white/10 group">
                <Heart className="w-10 h-10 text-gray-800 group-hover:scale-110 group-hover:text-red-500/40 transition-all duration-500" />
              </div>
              <h3 className="text-xl font-bold text-gray-200">Your Vault is Empty</h3>
              <p className="text-gray-500 text-sm mt-2 max-w-[200px] mx-auto leading-relaxed">
                Save your favorite channels for quick access anywhere.
              </p>
              <button 
                onClick={() => navigate('/')}
                className="mt-8 px-8 py-3 bg-blue-600 hover:bg-blue-50 rounded-2xl text-white font-bold text-xs uppercase tracking-widest transition-all shadow-xl shadow-blue-600/20"
              >
                Discover Channels
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="favorites-grid"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 gap-5"
          >
            {favoriteChannels.map((channel) => (
              <motion.div
                layout
                key={channel.id}
                variants={itemVariants}
                exit={{ scale: 0.8, opacity: 0 }}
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
                  
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
                  
                  {/* Play Button HUD */}
                  <div className="absolute inset-0 flex items-center justify-center translate-y-2 opacity-0 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
                    <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center shadow-2xl shadow-blue-500/50">
                      <Play className="w-6 h-6 text-white fill-white translate-x-0.5" />
                    </div>
                  </div>

                  <div className="absolute top-3 right-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFavorite(channel.id);
                      }}
                      className="p-2 backdrop-blur-xl bg-black/40 rounded-xl hover:bg-red-500 transition-all border border-white/10 group/unfav"
                    >
                      <Heart className="w-4 h-4 fill-white text-white group-hover/unfav:scale-75 transition-transform" />
                    </button>
                  </div>
                </div>

                <div className="p-4 flex items-center justify-between gap-3" onClick={() => navigate(`/player/${channel.id}`)}>
                   <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-xs text-gray-100 truncate group-hover:text-blue-400 transition-colors tracking-tight">
                      {channel.name}
                    </h4>
                    <div className="flex items-center gap-1.5 mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <Sparkles className="w-2.5 h-2.5 text-blue-500" />
                      <span className="text-[8px] font-black text-blue-500 uppercase tracking-widest">Premium quality</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
