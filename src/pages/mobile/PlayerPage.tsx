import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Hls from 'hls.js';
import { channelsService, type Channel } from '../../services/insforge';
import { ArrowLeft, Heart, Play, Pause, Volume2, VolumeX, Maximize, Loader2, AlertCircle, RotateCcw, Monitor } from 'lucide-react';
import { useFavorites } from '../../context/FavoritesContext';
import { motion, AnimatePresence } from 'framer-motion';

const MAX_RETRIES = 3;
const RETRY_DELAY = 2000;

export default function PlayerPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [channel, setChannel] = useState<Channel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef<any>(null);
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    const fetchChannel = async () => {
      if (!id) return;
      try {
        const data = await channelsService.getById(parseInt(id));
        if (data) setChannel(data);
        else setError('Channel not found');
      } catch (err) {
        console.error('Error fetching channel:', err);
        setError('Failed to load channel');
      } finally {
        setLoading(false);
      }
    };
    fetchChannel();
  }, [id]);

  useEffect(() => {
    if (!channel || !videoRef.current) return;
    const video = videoRef.current;
    const streamUrl = channel.stream_url;
    setError('');

    if (Hls.isSupported()) {
      const hls = new Hls({ maxLoadingDelay: 10, maxBufferLength: 30, liveSyncDurationCount: 3 });
      hlsRef.current = hls;
      hls.loadSource(streamUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setLoading(false);
        video.play().catch(() => setIsPlaying(false));
      });
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) handleFatalError(hls, data);
      });
      video.onplay = () => setIsPlaying(true);
      video.onpause = () => setIsPlaying(false);
      video.onvolumechange = () => setIsMuted(video.muted);
      return () => { hls.destroy(); hlsRef.current = null; };
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = streamUrl;
      video.addEventListener('loadedmetadata', () => {
        setLoading(false);
        video.play().catch(() => setIsPlaying(false));
      });
      video.onplay = () => setIsPlaying(true);
      video.onpause = () => setIsPlaying(false);
    } else {
      setError('HLS is not supported in this browser');
      setLoading(false);
    }
  }, [channel]);

  const handleFatalError = (hls: Hls, data: any) => {
    if (retryCount < MAX_RETRIES) {
      setError(`Reconnecting (${retryCount + 1}/${MAX_RETRIES})...`);
      setTimeout(() => {
        setRetryCount(prev => prev + 1);
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR) hls.startLoad();
        else hls.recoverMediaError();
      }, RETRY_DELAY);
    } else {
      setError('Signal Lost. Please try again later.');
    }
  };

  const handleRetry = () => {
    setRetryCount(0);
    setError('');
    setLoading(true);
    if (hlsRef.current) hlsRef.current.destroy();
    if (videoRef.current && channel) {
      const video = videoRef.current;
      if (Hls.isSupported()) {
        const hls = new Hls();
        hlsRef.current = hls;
        hls.loadSource(channel.stream_url);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          setLoading(false);
          video.play().catch(() => setIsPlaying(false));
        });
      }
    }
  };

  const handleUserActivity = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => setShowControls(false), 3000);
  };

  const togglePlay = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!videoRef.current) return;
    if (isPlaying) videoRef.current.pause();
    else videoRef.current.play().catch(() => {});
    handleUserActivity();
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    handleUserActivity();
  };

  const toggleFullscreen = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else videoRef.current.requestFullscreen();
    handleUserActivity();
  };

  if (loading && !channel) {
    return (
      <div className="fixed inset-0 bg-[#050505] flex flex-col items-center justify-center z-50">
        <motion.div 
          animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="w-24 h-24 bg-blue-500/20 rounded-full flex items-center justify-center mb-8 blur-xl absolute"
        />
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin relative z-10" />
        <p className="mt-8 text-blue-400 font-bold tracking-[0.3em] uppercase text-[10px] relative z-10">Establishing Link</p>
      </div>
    );
  }

  return (
    <div 
      className="fixed inset-0 bg-black z-50 flex flex-col overflow-hidden select-none"
      onMouseMove={handleUserActivity}
      onTouchStart={handleUserActivity}
    >
      <div className="flex-1 relative bg-black flex items-center justify-center group" onClick={() => setShowControls(!showControls)}>
        <video ref={videoRef} className="w-full h-full object-contain" playsInline autoPlay />
        
        {/* Cinema Vignette */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/60 via-transparent to-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

        <AnimatePresence>
          {showControls && (
            <>
              {/* Header HUD */}
              <motion.header 
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -20, opacity: 0 }}
                className="absolute top-0 left-0 right-0 z-20 p-6 flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <button onClick={(e) => { e.stopPropagation(); navigate(-1); }} className="w-12 h-12 glass-dark rounded-2xl flex items-center justify-center text-white border border-white/10 hover:bg-white/20 transition-all">
                    <ArrowLeft className="w-6 h-6" />
                  </button>
                  <div className="hidden sm:block">
                    <h1 className="text-white font-black text-xl tracking-tight leading-none">{channel?.name}</h1>
                    <p className="text-blue-400 text-[10px] font-black uppercase tracking-widest mt-1">Live Broadcast</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button onClick={(e) => { e.stopPropagation(); channel && toggleFavorite(channel.id); }} className="w-12 h-12 glass-dark rounded-2xl flex items-center justify-center border border-white/10 transition-all">
                    <Heart className={`w-6 h-6 transition-all ${channel && isFavorite(channel.id) ? 'fill-red-500 text-red-500 scale-110' : 'text-white/80'}`} />
                  </button>
                  <div className="px-4 py-2 glass-dark rounded-xl border border-white/10 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-white font-black text-[10px] uppercase tracking-widest leading-none">Live</span>
                  </div>
                </div>
              </motion.header>

              {/* Bottom HUD */}
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                className="absolute bottom-0 left-0 right-0 z-20 p-8"
              >
                <div className="max-w-3xl mx-auto glass-dark rounded-[2.5rem] p-4 flex items-center justify-between border border-white/10 shadow-2xl backdrop-blur-2xl">
                  <div className="flex items-center gap-2">
                    <button onClick={togglePlay} className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-black hover:scale-105 active:scale-95 transition-all shadow-xl shadow-white/10">
                      {isPlaying ? <Pause className="w-6 h-6 fill-black" /> : <Play className="w-6 h-6 fill-black translate-x-0.5" />}
                    </button>
                    <button onClick={toggleMute} className="w-14 h-14 glass-dark rounded-2xl flex items-center justify-center text-white border border-white/5 hover:bg-white/10 transition-all">
                      {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
                    </button>
                  </div>

                  <div className="flex-1 px-8 hidden sm:flex items-center gap-4">
                     <div className="h-1 bg-white/10 flex-1 rounded-full relative overflow-hidden">
                        <motion.div 
                          className="absolute inset-0 bg-blue-500" 
                          animate={{ x: ['-100%', '0%'] }} 
                          transition={{ repeat: Infinity, duration: 10, ease: 'linear' }}
                        />
                     </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button className="w-14 h-14 glass-dark rounded-2xl flex items-center justify-center text-white border border-white/5 hover:bg-white/10 transition-all">
                       <Monitor className="w-6 h-6" />
                    </button>
                    <button onClick={toggleFullscreen} className="w-14 h-14 glass-dark rounded-2xl flex items-center justify-center text-white border border-white/5 hover:bg-white/10 transition-all">
                      <Maximize className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Status Overlays */}
        <AnimatePresence>
          {error && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="absolute inset-0 z-30 flex items-center justify-center bg-black/90 backdrop-blur-md p-6">
              <div className="text-center max-w-xs">
                <div className="w-20 h-20 bg-red-500/10 rounded-[2rem] flex items-center justify-center mx-auto mb-6 border border-red-500/20">
                   <AlertCircle className="w-10 h-10 text-red-500" />
                </div>
                <h2 className="text-xl font-black text-white mb-2 tracking-tight">Signal Interrupted</h2>
                <p className="text-gray-500 text-sm mb-8 leading-relaxed font-medium">{error}</p>
                <button onClick={handleRetry} className="w-full py-4 bg-white text-black rounded-[1.25rem] font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl hover:scale-[1.02] transition-all">
                  <RotateCcw className="w-4 h-4" />
                  Attempt Reconnect
                </button>
              </div>
            </motion.div>
          )}

          {!isPlaying && !error && showControls && (
            <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} className="absolute pointer-events-none">
              <div className="w-24 h-24 rounded-full bg-white/10 backdrop-blur-3xl flex items-center justify-center border border-white/20">
                <Play className="w-10 h-10 text-white fill-white ml-2" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
