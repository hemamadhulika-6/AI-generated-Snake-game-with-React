/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import MusicPlayer from './components/MusicPlayer';
import SnakeGame from './components/SnakeGame';

export default function App() {
  return (
    <div className="min-h-screen bg-bg text-white font-sans selection:bg-accent/30 overflow-hidden relative flex flex-col items-center justify-center p-4 md:p-8">
      {/* Atmospheric background—layered gradients */}
      <div className="fixed inset-0 atmosphere pointer-events-none z-0" />
      
      <div className="z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Left Column: Immersive Media Player */}
        <div className="lg:col-span-5 flex flex-col justify-center h-full space-y-12 order-2 lg:order-1">
          <div className="space-y-4">
            <h1 className="text-serif italic text-6xl md:text-8xl text-white/90 tracking-tighter leading-none">
              Neon<br/>Beats
            </h1>
            <div className="flex items-center space-x-4">
              <div className="h-[1px] w-12 bg-white/20" />
              <p className="status-label text-[10px] text-white/40">Atmospheric Audio Interface</p>
            </div>
          </div>
          
          <div className="glass-panel p-1 rounded-[40px]">
            <MusicPlayer />
          </div>
        </div>

        {/* Right Column: Game Module */}
        <div className="lg:col-span-7 flex justify-center items-center order-1 lg:order-2">
          <div className="glass-panel p-1 rounded-[20px]">
            <SnakeGame />
          </div>
        </div>

      </div>

      {/* Subtle Footer */}
      <div className="fixed bottom-8 left-8 flex items-center space-x-4 pointer-events-none">
        <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
        <span className="status-label text-[8px] text-white/20">System Active // v2.4.0</span>
      </div>
    </div>
  );
}
