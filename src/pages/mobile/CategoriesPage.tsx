import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { categoriesService, channelsService, type Category, type Channel } from '../../services/insforge';
import { ChevronRight, Play, Heart, Tv, Loader2, Grid } from 'lucide-react';
import { useFavorites } from '../../context/FavoritesContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function MobileCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoriesData, channelsData] = await Promise.all([
          categoriesService.getAll(),
          channelsService.getAll(),
        ]);
        setCategories(categoriesData);
        setChannels(channelsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredChannels = selectedCategory
    ? channels.filter((c) => c.category_id === selectedCategory)
    : [];

  const getCategoryName = (id: number) => categories.find(c => c.id === id)?.name || "Category";

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-blue-400">
        <Loader2 className="w-10 h-10 animate-spin mb-4" />
        <p className="text-sm font-medium tracking-widest uppercase opacity-50">Loading Categories</p>
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const itemVariants = {
    hidden: { x: -20, opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.4 }
    }
  };

  return (
    <div className="pb-8">
      <AnimatePresence mode="wait">
        {selectedCategory ? (
          <motion.div
            key="category-detail"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <button
                onClick={() => setSelectedCategory(null)}
                className="flex items-center gap-3 text-blue-400 font-bold text-sm group"
              >
                <div className="w-10 h-10 rounded-2xl glass-dark flex items-center justify-center group-hover:bg-blue-600/20 transition-all border border-white/5">
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </div>
                <span>All Categories</span>
              </button>
              <h2 className="text-xl font-black tracking-tight text-white">{getCategoryName(selectedCategory)}</h2>
            </div>

            {filteredChannels.length === 0 ? (
              <div className="text-center py-20 glass-dark rounded-[2.5rem] border border-white/5">
                <Tv className="w-16 h-16 text-gray-800 mx-auto mb-4" />
                <p className="text-gray-500 font-bold">No channels in this category</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-5">
                {filteredChannels.map((channel) => (
                  <motion.div
                    layoutId={`channel-${channel.id}`}
                    key={channel.id}
                    className="group glass-dark rounded-[2rem] overflow-hidden border border-white/5 transition-all duration-300"
                  >
                    <div
                      className="relative aspect-video overflow-hidden cursor-pointer"
                      onClick={() => navigate(`/player/${channel.id}`)}
                    >
                      {channel.logo_url ? (
                        <img src={channel.logo_url} alt={channel.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-900/50">
                          <Tv className="w-10 h-10 text-gray-800" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center scale-75 group-hover:scale-100 transition-transform shadow-xl shadow-blue-500/30">
                          <Play className="w-6 h-6 text-white fill-white translate-x-0.5" />
                        </div>
                      </div>
                    </div>
                    <div className="p-4 flex items-center justify-between gap-3">
                       <h4 className="font-bold text-xs text-gray-100 truncate flex-1 tracking-tight">{channel.name}</h4>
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
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="category-list"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
             <div className="flex items-center justify-between mb-2">
              <h3 className="text-2xl font-black tracking-tight text-white flex items-center gap-3">
                <Grid className="w-6 h-6 text-blue-500" />
                Categories
              </h3>
            </div>

            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 gap-4"
            >
              {categories.map((category) => {
                const channelCount = channels.filter((c) => c.category_id === category.id).length;
                return (
                  <motion.button
                    key={category.id}
                    variants={itemVariants}
                    whileHover={{ scale: 1.02, x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedCategory(category.id)}
                    className="w-full glass-dark rounded-[2rem] p-5 flex items-center justify-between group border border-white/5 hover:border-blue-500/30 transition-all duration-300 shadow-xl"
                  >
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 rounded-[1.25rem] bg-gradient-to-br from-blue-600/20 to-cyan-500/20 flex items-center justify-center border border-blue-500/10 group-hover:border-blue-500/40 transition-all overflow-hidden">
                        {category.icon ? (
                          <img src={category.icon} alt={category.name} className="w-full h-full object-cover" />
                        ) : (
                          <Tv className="w-7 h-7 text-blue-400 group-hover:scale-110 transition-transform" />
                        )}
                      </div>
                      <div className="text-left">
                        <h3 className="font-black text-gray-100 group-hover:text-blue-400 transition-colors uppercase tracking-tight text-lg">{category.name}</h3>
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.3em] mt-1.5">{channelCount} Channels</p>
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-gray-700 group-hover:text-blue-400 group-hover:bg-blue-600/10 transition-all border border-transparent group-hover:border-blue-500/20">
                      <ChevronRight className="w-6 h-6" />
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
