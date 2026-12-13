import { SwotItem } from "../types";

export const SWOT_DATA: SwotItem[] = [
  {
    id: "erlang",
    name: "Erlang Concurrency & Actor Model (BEAM)",
    category: "Erlang Concurrency",
    icon: "Cpu",
    tagline: "The gold standard for ultra-scalable, fault-tolerant concurrent distributed systems.",
    strengths: [
      "Lightweight processes (~300 bytes initial memory, millions per node)",
      "Preemptive scheduling prevents thread starvation and ensures predictable tail latency",
      "Share-nothing architecture with mailbox message passing eliminates lock contention",
      "Supervision trees ('Let It Crash' philosophy) guarantee autonomous self-healing"
    ],
    weaknesses: [
      "Steep learning curve for functional syntax and BEAM VM tuning",
      "Higher CPU cycles per single computational task compared to native C/Rust",
      "Not native to browser environments (requires server-side edge relay or WASM compilation limits)"
    ],
    opportunities: [
      "Powering central edge mesh coordinator relays and message backbone brokers",
      "Seamless integration with browser WebSocket clusters for multi-tenant pub/sub",
      "Real-time distributed state CRDT synchronization across edge regions"
    ],
    threats: [
      "Ecosystem adoption lag in frontend-heavy developer teams",
      "Distributed partition edge cases (split-brain) requiring rigorous consensus protocols"
    ],
    metrics: {
      throughput: "2.5M msgs/sec",
      memoryOverhead: "300 bytes / proc",
      coldStart: "< 1 ms",
      faultTolerance: "Supervision Trees / Let It Crash",
      scalabilityScore: 95
    },
    deepDiveDescription: "Erlang's BEAM virtual machine operates on lightweight green threads (processes) isolated from one another with private heaps and garbage collection. When applied to user-contributed server peer mesh networks, Erlang excels as the master coordinator and routing fabric, handling millions of simultaneous socket connections without blocking."
  },
  {
    id: "dart",
    name: "Dart Memory Isolates & Flutter",
    category: "Dart Isolates",
    icon: "Layers",
    tagline: "Type-safe, multi-threaded client execution via isolated memory heaps.",
    strengths: [
      "True concurrency on mobile/desktop client devices without locking shared memory",
      "Efficient background parsing, SQLite query processing, and cryptographic hashing",
      "Strong typing and sound null safety reduce runtime concurrency bugs",
      "Rich ecosystem for cross-platform Flutter client apps running edge nodes"
    ],
    weaknesses: [
      "Isolate spawning overhead (requires serialization/deserialization over SendPort)",
      "Garbage collection pauses per isolate can affect 120fps UI budgets if unmanaged",
      "Web compilation (dart2js / Wasm) has different threading semantics (Web Workers)"
    ],
    opportunities: [
      "Running client-side local edge peer nodes directly inside Flutter mobile apps",
      "Offloading intensive SQLite WAL sync and vector embedding searches from main UI thread",
      "Cross-platform desktop edge nodes acting as user-contributed micro-servers"
    ],
    threats: [
      "Browser memory constraints when spinning up numerous Web Worker isolates",
      "Complex async port communication boilerplate for bidirectional streaming"
    ],
    metrics: {
      throughput: "850k msgs/sec",
      memoryOverhead: "1.2 KB / isolate",
      coldStart: "5 - 15 ms",
      faultTolerance: "Isolated Heap Boundaries",
      scalabilityScore: 85
    },
    deepDiveDescription: "Dart isolates do not share mutable state. Communication is accomplished purely via message passing over SendPorts. In a user-contributed peer mesh running on Flutter, isolates allow local database queries and peer gossip protocols to execute seamlessly without dropping UI frames."
  },
  {
    id: "sqlite",
    name: "SQLite (WAL Mode & WASM Edge Storage)",
    category: "SQLite WASM",
    icon: "Database",
    tagline: "Embedded transactional reliability with zero-config ACID guarantees at the edge.",
    strengths: [
      "Write-Ahead Logging (WAL) enables concurrent readers while writing",
      "In-browser WASM compilation allows full SQL relational queries in client temp cache",
      "Extremely low footprint and robust crash recovery via rollback journals",
      "Supports complex joins, indexing, and FTS5 full-text search right in local storage"
    ],
    weaknesses: [
      "Single-writer bottleneck under extremely high concurrent write contention",
      "Browser storage quotas (IndexedDB backing for OPFS/WASM SQLite) can evict data",
      "Distributed synchronization requires custom CRDT or state-vector merge logic"
    ],
    opportunities: [
      "Acting as the local durable cache for offline-first browser edge nodes",
      "Syncing delta changesets upstream to Erlang mesh relays via compressed blobs",
      "Local vector storage for embedded AI retrieval-augmented generation (RAG) at the edge"
    ],
    threats: [
      "Browser privacy settings clearing site data without warning",
      "File handle locks across multiple browser tabs sharing the same OPFS storage"
    ],
    metrics: {
      throughput: "120k tx/sec",
      memoryOverhead: "2 MB - 8 MB RAM",
      coldStart: "10 - 50 ms",
      faultTolerance: "ACID + WAL Recovery",
      scalabilityScore: 90
    },
    deepDiveDescription: "SQLite in WASM with OPFS (Origin Private File System) support brings full relational power to browser temp caches. It serves as the durable relational anchor for peer nodes, allowing rich queries over cached chunks before broadcasting deltas across the mesh."
  },
  {
    id: "webrtc",
    name: "WebRTC Data Channels & WebSockets (RTS Sockets)",
    category: "WebRTC / WebSockets",
    icon: "Share2",
    tagline: "Sub-millisecond P2P binary transport and resilient real-time socket streams.",
    strengths: [
      "Direct browser-to-browser P2P data channels bypass intermediary servers for media/data",
      "UDP-based SCTP in WebRTC allows configurable reliable or unreliable packet delivery",
      "WebSockets provide reliable TCP fallback for firewall-restricted edge relays",
      "Enables truly decentralized user-contributed server peer clusters"
    ],
    weaknesses: [
      "STUN/TURN server dependency for NAT traversal and firewall hole punching",
      "High connection establishment latency (ICE candidate gathering overhead)",
      "Browser connection limits and battery drain on mobile peers maintaining mesh mesh"
    ],
    opportunities: [
      "Decentralized CDN caching where users download temporary chunks from nearby peers",
      "Live collaborative edge synchronization without cloud egress costs",
      "Ultra-low latency multiplayer state sharing and distributed agent sync"
    ],
    threats: [
      "Strict corporate firewalls blocking UDP/WebRTC ports",
      "Malicious peer injection and lack of encrypted payload verification in open mesh"
    ],
    metrics: {
      throughput: "450k msgs/sec",
      memoryOverhead: "1.5 MB / socket pool",
      coldStart: "50 - 200 ms",
      faultTolerance: "P2P Multi-Path Re-routing",
      scalabilityScore: 90
    },
    deepDiveDescription: "WebSockets and WebRTC Data Channels form the nervous system of the browser edge mesh. While WebSockets anchor the reliable signaling and relay path, WebRTC Data Channels enable direct browser peer-to-peer chunk transfers, slashing bandwidth costs and latency."
  },
  {
    id: "cache",
    name: "Browser Temp Cache (IndexedDB / Cache API / Memory)",
    category: "Browser Temp Cache",
    icon: "HardDrive",
    tagline: "Lightning-fast client-side ephemeral storage for zero-latency edge retrieval.",
    strengths: [
      "Zero network latency for cached asset and compute result retrieval",
      "Automatic tiered eviction (Memory -> Cache API -> OPFS IndexedDB)",
      "Enables offline-first web applications and instant UI loading",
      "Content-addressable caching prevents redundant downloads across mesh peers"
    ],
    weaknesses: [
      "Ephemeral nature: storage can be purged by the browser under memory pressure",
      "Security sandboxing restricts cross-origin shared caching without explicit CORS/ServiceWorkers",
      "Asynchronous IndexedDB API ergonomics can lead to callback complexity"
    ],
    opportunities: [
      "Smart predictive caching driven by local AI models forecasting user navigation",
      "Distributed user-contributed peer cache where browser shards large datasets",
      "Instantaneous fallback during intermittent network dropouts"
    ],
    threats: [
      "Storage exhaustion leading to unexpected data loss",
      "Cache poisoning attacks if peer verification signatures are absent"
    ],
    metrics: {
      throughput: "300k ops/sec",
      memoryOverhead: "500 KB - 5 MB RAM",
      coldStart: "2 - 10 ms",
      faultTolerance: "Tiered LRU Eviction",
      scalabilityScore: 80
    },
    deepDiveDescription: "Browser temp cache layers bridge the gap between volatile RAM and persistent storage. In our user-contributed server peer mesh, browser caches store temporary AI compute shards, encrypted database delta blocks, and static assets, acting as the edge-most caching tier."
  }
];
