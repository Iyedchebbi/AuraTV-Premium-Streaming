import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { channelsService, categoriesService, type Channel, type Category } from '../../services/insforge';
import { Play, Heart, Tv, Loader2, Sparkles } from 'lucide-react';
import { useFavorites } from '../../context/FavoritesContext';
import { motion } from 'framer-motion';

export default function HomePage() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [channelsData, categoriesData] = await Promise.all([
          channelsService.getAll(),
          categoriesService.getAll(),
        ]);
        setChannels(channelsData);
        setCategories(categoriesData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getCategoryName = (categoryId: number) => {
    const category = categories.find((c) => c.id === categoryId);
    return category?.name || 'Aura Global';
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-blue-400">
        <Loader2 className="w-10 h-10 animate-spin mb-4" />
        <p className="text-sm font-medium tracking-widest uppercase opacity-50">Syncing Channels</p>
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1
    }
  };

  return (
    <div className="space-y-8 pb-8">
      {/* Featured Header */}
      <motion.section 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-blue-600 to-cyan-500 p-8 shadow-2xl shadow-blue-500/20"
      >
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-blue-100/80 text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
            <Sparkles className="w-3 h-3" />
            <span>Premium Pick</span>
          </div>
          <h2 className="text-3xl font-black text-white mb-2 tracking-tight">Discover<br/>Aura Plus</h2>
          <p className="text-blue-100/70 text-sm max-w-[180px] leading-relaxed font-medium">
            Explore the best international live streams in 4K.
          </p>
        </div>
        <div className="absolute top-0 right-0 -mr-8 -mt-8 w-48 h-48 bg-white/10 blur-[80px] rounded-full" />
        <div className="absolute bottom-4 right-6 opacity-20">
           <Tv className="w-24 h-24 text-white" />
        </div>
      </motion.section>

      <section>
        <div className="flex items-center justify-between mb-6 px-1">
          <h3 className="text-xl font-bold tracking-tight text-white flex items-center gap-3">
            <span className="w-1.5 h-6 bg-blue-500 rounded-full" />
            Live Channels
          </h3>
          <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 px-3 py-1.5 rounded-full border border-blue-500/20 uppercase tracking-wider">
            {channels.length} Total
          </span>
        </div>

        {channels.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16 glass-dark rounded-[2.5rem] border border-white/5"
          >
            <Tv className="w-16 h-16 text-gray-800 mx-auto mb-4" />
            <p className="text-gray-400 font-bold">No channels found</p>
            <p className="text-gray-600 text-xs mt-1 uppercase tracking-widest leading-loose">Check back in a few moments</p>
          </motion.div>
        ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 gap-5"
          >
            {channels.map((channel) => (
              <motion.div
                key={channel.id}
                variants={itemVariants}
                whileHover={{ y: -6 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="group glass-dark rounded-[2rem] overflow-hidden border border-white/5 hover:border-blue-500/30 transition-all duration-500 hover:shadow-2xl hover:shadow-blue-500/10"
              >
                <div
                  className="relative aspect-[4/3] overflow-hidden cursor-pointer"
                  onClick={() => navigate(`/player/${channel.id}`)}
                >
                  {channel.logo_url ? (
                    <motion.img
                      whileHover={{ scale: 1.15 }}
                      transition={{ duration: 0.8 }}
                      src={channel.logo_url}
                      alt={channel.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-900/50">
                      <Tv className="w-10 h-10 text-gray-800" />
                    </div>
                  )}
                  
                  {/* Glass Overlay on Hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
                  
                  {/* Play Button HUD */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 scale-75 group-hover:scale-100">
                    <div className="w-14 h-14 bg-blue-500 rounded-full flex items-center justify-center shadow-2xl shadow-blue-500/50">
                      <Play className="w-7 h-7 text-white fill-white translate-x-0.5" />
                    </div>
                  </div>

                  <div className="absolute top-3 right-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(channel.id);
                      }}
                      className="p-2.5 backdrop-blur-xl bg-black/40 rounded-2xl hover:bg-red-500 group/fav transition-all border border-white/10"
                    >
                      <Heart
                        className={`w-4 h-4 transition-all duration-300 ${
                          isFavorite(channel.id) 
                            ? 'fill-white text-white scale-110' 
                            : 'text-white/70 group-hover/fav:text-white'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="p-4" onClick={() => navigate(`/player/${channel.id}`)}>
                   <h4 className="font-bold text-sm text-gray-100 truncate group-hover:text-blue-400 transition-colors tracking-tight">
                    {channel.name}
                  </h4>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500/50" />
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest truncate">
                      {getCategoryName(channel.category_id)}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>
    </div>
  );
}
