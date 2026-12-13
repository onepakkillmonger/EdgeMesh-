export interface SwotItem {
  id: string;
  name: string;
  category: 'Erlang Concurrency' | 'Dart Isolates' | 'SQLite WASM' | 'WebRTC / WebSockets' | 'Browser Temp Cache';
  icon: string;
  tagline: string;
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
  metrics: {
    throughput: string;
    memoryOverhead: string;
    coldStart: string;
    faultTolerance: string;
    scalabilityScore: number;
  };
  deepDiveDescription: string;
}

export interface PeerNode {
  id: string;
  name: string;
  type: 'Browser Edge' | 'Relay Server' | 'WASM SQLite Node' | 'Isolate Worker';
  status: 'active' | 'syncing' | 'idle' | 'warning';
  cpuUsage: number;
  memoryUsage: number;
  cacheItems: number;
  latencyMs: number;
  connectedPeers: string[];
}

export interface BenchmarkMetric {
  name: string;
  throughput: string;
  memoryPerNode: string;
  coldStart: string;
  faultTolerance: string;
  networkModel: string;
  swotScore: {
    strengths: number;
    weaknesses: number;
    opportunities: number;
    threats: number;
  };
}
