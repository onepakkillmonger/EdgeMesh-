import React from "react";
import { Network, Cpu, Layers, Database, Share2, HardDrive, ArrowRight, ShieldCheck, Zap, Globe } from "lucide-react";
import { SWOT_DATA } from "../data/swotData";

interface OverviewViewProps {
  onNavigate: (tab: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-10 pb-16">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 border border-slate-800 p-8 md:p-12 shadow-2xl">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-500/10 via-transparent to-transparent pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold mb-6">
            <Globe className="w-3.5 h-3.5" />
            <span>Distributed Edge Mesh & Browser Temp Cache Architecture</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
            User-Contributed Server Peers & Edge Storage Comparison
          </h1>
          <p className="text-slate-300 text-base md:text-lg mb-8 leading-relaxed">
            An advanced technical evaluation and interactive simulator contrasting <span className="text-cyan-400 font-semibold">Erlang BEAM Concurrency</span>, <span className="text-indigo-400 font-semibold">Dart Memory Isolates</span>, <span className="text-emerald-400 font-semibold">SQLite WAL / WASM</span>, <span className="text-amber-400 font-semibold">WebRTC/WebSockets (RTS Sockets)</span>, and <span className="text-purple-400 font-semibold">Browser Ephemeral Temp Cache</span>.
          </p>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => onNavigate("swot")}
              className="px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold flex items-center space-x-2 transition-all shadow-lg shadow-cyan-500/25"
            >
              <span>Explore SWOT Analysis</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate("simulator")}
              className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold border border-slate-700 flex items-center space-x-2 transition-all"
            >
              <span>Launch P2P Simulator</span>
            </button>
          </div>
        </div>
      </div>

      {/* 5 Pillar Cards */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-6">Core Architecture Pillars</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SWOT_DATA.map((item) => {
            const icons: Record<string, any> = {
              Cpu: Cpu,
              Layers: Layers,
              Database: Database,
              Share2: Share2,
              HardDrive: HardDrive,
            };
            const Icon = icons[item.icon] || Cpu;

            return (
              <div
                key={item.id}
                className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all flex flex-col justify-between shadow-xl group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 font-mono">
                      Score: {item.metrics.scalabilityScore}%
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors">
                    {item.name}
                  </h3>
                  <p className="text-sm text-slate-400 mb-4 line-clamp-2">{item.tagline}</p>
                  
                  <div className="grid grid-cols-2 gap-2 mb-4 text-xs font-mono bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                    <div>
                      <span className="text-slate-500 block">Throughput</span>
                      <span className="text-cyan-400 font-bold">{item.metrics.throughput}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Cold Start</span>
                      <span className="text-indigo-400 font-bold">{item.metrics.coldStart}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onNavigate("swot")}
                  className="w-full mt-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors"
                >
                  <span>View SWOT & Deep Dive</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}

          {/* Architecture Summary Card */}
          <div className="bg-gradient-to-br from-cyan-950/40 via-indigo-950/40 to-slate-900 border border-cyan-500/30 rounded-2xl p-6 flex flex-col justify-between shadow-xl">
            <div>
              <div className="w-12 h-12 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Hybrid Mesh Synergy</h3>
              <p className="text-sm text-slate-300 mb-4">
                Combining Erlang relay coordinators with browser OPFS SQLite WASM and WebRTC data channels creates an unstoppable serverless peer mesh.
              </p>
            </div>
            <button
              onClick={() => onNavigate("architect")}
              className="w-full py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold flex items-center justify-center space-x-1.5 transition-colors"
            >
              <span>Ask AI Edge Architect</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
