import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'motion/react';

const TRACKS = [
  { id: 1, title: 'Atmosphere X', artist: 'Neural Core', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'Deep Logic', artist: 'Bit Stream', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'Neon Pulse', artist: 'Cyber Drift', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const togglePlay = () => {
    if (isPlaying) {
      audioRef.current?.pause();
    } else {
      audioRef.current?.play().catch(e => console.error("Audio play failed:", e));
    }
    setIsPlaying(!isPlaying);
  };

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(e => console.error("Audio play failed:", e));
    }
  }, [currentTrackIndex]);

  return (
    <div className="hardware-surface w-full max-w-sm overflow-hidden flex flex-col">
      <div className="p-6 space-y-8">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <div className="status-label">Audio Processor v1.0</div>
            <h2 className="text-xl font-light text-white tracking-tight">{currentTrack.title}</h2>
            <div className="text-xs text-white/40 font-mono italic">{currentTrack.artist}</div>
          </div>
          <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.6)] animate-pulse' : 'bg-white/10'}`} />
        </div>

        <div className="relative flex items-center justify-center py-4">
          <div className="radial-track w-48 h-48 flex items-center justify-center">
            <div className="w-40 h-40 rounded-full bg-gradient-to-br from-white/5 to-transparent border border-white/5 flex flex-col items-center justify-center">
              <div className="timer-display text-white/60 mb-1">00:00:00</div>
              <div className="status-label text-[8px]">Bitrate: 320kbps</div>
            </div>
          </div>
          
          {/* Playback Controls */}
          <div className="absolute inset-0 flex items-center justify-between px-2">
            <button onClick={prevTrack} className="p-2 text-white/40 hover:text-white transition-colors">
              <SkipBack size={16} />
            </button>
            <button 
              onClick={togglePlay} 
              className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-white/10 transition-colors"
            >
              {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-1" />}
            </button>
            <button onClick={nextTrack} className="p-2 text-white/40 hover:text-white transition-colors">
              <SkipForward size={16} />
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="status-label">Gain Control</div>
            <div className="timer-display text-white/40">{Math.round(volume * 100)}%</div>
          </div>
          <div className="flex items-center space-x-4">
            <button onClick={() => setIsMuted(!isMuted)} className="text-white/40 hover:text-white">
              {isMuted || volume === 0 ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
            <div className="relative flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                className="absolute inset-y-0 left-0 bg-white/20"
                animate={{ width: `${(isMuted ? 0 : volume) * 100}%` }}
              />
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(parseFloat(e.target.value));
                  setIsMuted(false);
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-black/40 border-t border-white/5 p-4 flex justify-between items-center">
        <div className="flex space-x-1">
          {[...Array(12)].map((_, i) => (
            <div 
              key={i} 
              className={`w-1 h-3 rounded-full ${i < 8 ? 'bg-white/20' : 'bg-white/5'}`} 
              style={{ height: `${Math.random() * 12 + 4}px` }}
            />
          ))}
        </div>
        <div className="status-label text-[8px]">Stable Connection</div>
      </div>

      <audio ref={audioRef} src={currentTrack.url} onEnded={nextTrack} />
    </div>
  );
}
