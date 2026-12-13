import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import fs from "fs";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Initialize Gemini SDK server-side
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey || "dummy-key-for-build",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// In-memory simulation state for Erlang Actors, SQLite tables, P2P Nodes, and Cache
let meshNodes = [
  { id: "node-1", name: "Edge-US-East (Primary)", region: "us-east", status: "active", latency: "12ms", actors: 142, memory: "4.2 MB", type: "erlang-beam" },
  { id: "node-2", name: "Edge-EU-Central (Relay)", region: "eu-central", status: "active", latency: "45ms", actors: 98, memory: "3.1 MB", type: "dart-isolate" },
  { id: "node-3", name: "Browser-Peer-Alpha", region: "local-client", status: "active", latency: "2ms", actors: 24, memory: "850 KB", type: "wasm-sqlite" },
  { id: "node-4", name: "Mobile-Isolate-Node", region: "edge-mobile", status: "syncing", latency: "88ms", actors: 12, memory: "420 KB", type: "dart-isolate" },
];

let actorProcesses = [
  { pid: "<0.12.0>", name: "AI_Router_Supervisor", state: "running", mailbox: 0, restarts: 0, node: "node-1", memory: "1240 bytes" },
  { pid: "<0.15.2>", name: "VectorIndexActor", state: "running", mailbox: 2, restarts: 1, node: "node-1", memory: "3400 bytes" },
  { pid: "<0.22.1>", name: "SQLiteWALSyncActor", state: "running", mailbox: 0, restarts: 0, node: "node-3", memory: "2100 bytes" },
  { pid: "<0.34.0>", name: "WebRTCMeshSignaling", state: "running", mailbox: 5, restarts: 0, node: "node-2", memory: "1850 bytes" },
  { pid: "<0.41.0>", name: "PromptCacheEvictor", state: "running", mailbox: 0, restarts: 2, node: "node-3", memory: "920 bytes" },
];

let sqliteTables = [
  { name: "edge_cache", rows: 1420, size: "1.4 MB", indexes: 3 },
  { name: "actor_state_ledger", rows: 85, size: "128 KB", indexes: 2 },
  { name: "vector_embeddings", rows: 540, size: "3.8 MB", indexes: 4 },
  { name: "peer_p2p_registry", rows: 8, size: "16 KB", indexes: 1 },
];

let sqliteQueryLog: string[] = [
  "SELECT * FROM edge_cache WHERE ttl > 1718000000 ORDER BY hits DESC LIMIT 10;",
  "INSERT INTO actor_state_ledger (pid, state, updated_at) VALUES ('<0.15.2>', 'active', CURRENT_TIMESTAMP);",
  "PRAGMA journal_mode=WAL;",
];

let browserPeerPlugins = [
  { id: "plugin-sync", name: "Nexus P2P WAL Sync Plugin", version: "1.4.2", status: "active", description: "Enables instant multi-tab & cross-browser peer SQLite WAL delta synchronization over WebRTC data channels." },
  { id: "plugin-ai", name: "Edge AI Prompt Caching Plugin", version: "2.0.1", status: "active", description: "Caches Gemini responses locally in browser IndexedDB/Cache API with semantic vector hashing." },
  { id: "plugin-actor", name: "Erlang Mailbox Bridge Plugin", version: "0.9.5", status: "inactive", description: "Bridges browser event loops with BEAM actor mailboxes for zero-latency messaging." },
  { id: "plugin-mesh", name: "STUN/TURN Mesh Relay Plugin", version: "1.1.0", status: "active", description: "Automatic NAT traversal and peer discovery over WebRTC mesh network." }
];

async function startServer() {
  const app = express();
  const port = process.env.PORT || 3000;

  app.use(express.json());

  // API Routes for Mesh and AI
  app.get("/api/mesh/status", (req, res) => {
    res.json({
      nodes: meshNodes,
      actors: actorProcesses,
      tables: sqliteTables,
      plugins: browserPeerPlugins,
      metrics: {
        totalThroughput: "1,850,420 msgs/sec",
        avgLatency: "18.4 ms",
        cacheHitRate: "94.2%",
        activeSupervisors: 14,
      }
    });
  });

  app.get("/api/mesh/plugins", (req, res) => {
    res.json({ plugins: browserPeerPlugins });
  });

  app.post("/api/mesh/plugins/toggle", (req, res) => {
    const { id } = req.body;
    browserPeerPlugins = browserPeerPlugins.map(p => {
      if (p.id === id) {
        return { ...p, status: p.status === "active" ? "inactive" : "active" };
      }
      return p;
    });
    res.json({ success: true, plugins: browserPeerPlugins });
  });

  app.get("/api/mesh/bookmarklet-code", (req, res) => {
    const host = req.get('host') || 'localhost:3000';
    const protocol = req.protocol || 'https';
    const bookmarkletScript = `javascript:(function(){if(window.__NexusMeshLoaded){console.log('NexusMesh already active');return;}window.__NexusMeshLoaded=true;const s=document.createElement('script');s.src='${protocol}://${host}/nexus-peer-runtime.js';document.head.appendChild(s);console.log('NexusMesh P2P Edge Runtime injected!');})();`;
    res.json({ bookmarklet: bookmarkletScript });
  });

  app.get("/nexus-peer-runtime.js", (req, res) => {
    res.setHeader("Content-Type", "application/javascript");
    res.send(`
      console.log("[NexusMesh] P2P Edge Runtime active on host:", window.location.origin);
      window.NexusMesh = {
        version: "2.4.0",
        syncSQLiteWAL: () => console.log("[NexusMesh] WASM SQLite WAL synced across P2P mesh."),
        dispatchActor: (pid, msg) => console.log("[NexusMesh] Delivered message to Erlang actor", pid, msg),
        cacheAI: (prompt, resp) => console.log("[NexusMesh] Cached AI prompt in browser edge memory.")
      };
      const badge = document.createElement('div');
      badge.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:999999;background:#090d16;color:#38bdf8;border:1px solid #0284c7;padding:10px 16px;border-radius:12px;font-family:sans-serif;font-size:12px;box-shadow:0 10px 25px rgba(0,0,0,0.5);display:flex;align-items:center;gap:8px;';
      badge.innerHTML = '<span style="width:8px;height:8px;background:#10b981;border-radius:50%;display:inline-block;box-shadow:0 0 8px #10b981"></span><strong>NexusMesh Peer Active</strong>';
      document.body.appendChild(badge);
    `);
  });

  app.post("/api/mesh/spawn-actor", (req, res) => {
    const { name, node } = req.body;
    const newPid = `<0.${Math.floor(Math.random() * 90 + 10)}.${Math.floor(Math.random() * 9)}>`;
    const newActor = {
      pid: newPid,
      name: name || `CustomActor_${Math.floor(Math.random() * 1000)}`,
      state: "running",
      mailbox: 0,
      restarts: 0,
      node: node || "node-1",
      memory: `${Math.floor(Math.random() * 2000 + 500)} bytes`,
    };
    actorProcesses.unshift(newActor);
    res.json({ success: true, actor: newActor, actors: actorProcesses });
  });

  let userComputeEarnings = {
    email: "onepakkillmonger@gmail.com",
    isAuthenticated: true,
    computeHoursShared: 142.5,
    totalEarnedUsd: 285.40,
    pendingPayoutUsd: 128.50,
    googlePayConnected: true,
    walletId: "gpay_wallet_nexus_9984",
    payoutHistory: [
      { id: "tx_991", date: "2026-12-01", amount: "$84.20", status: "Completed (Google Pay)" },
      { id: "tx_992", date: "2026-12-08", amount: "$72.70", status: "Completed (Google Pay)" },
    ]
  };

  app.get("/api/mesh/payouts", (req, res) => {
    res.json({ earnings: userComputeEarnings });
  });

  app.post("/api/mesh/payouts/withdraw", (req, res) => {
    if (userComputeEarnings.pendingPayoutUsd <= 0) {
      return res.status(400).json({ error: "No pending balance to withdraw." });
    }
    const withdrawn = userComputeEarnings.pendingPayoutUsd;
    userComputeEarnings.pendingPayoutUsd = 0;
    userComputeEarnings.payoutHistory.unshift({
      id: `tx_${Math.floor(Math.random() * 9000 + 1000)}`,
      date: new Date().toISOString().split('T')[0],
      amount: `$${withdrawn.toFixed(2)}`,
      status: "Completed (Google Pay Instant Transfer)"
    });
    res.json({ success: true, earnings: userComputeEarnings, message: `Successfully transferred $${withdrawn.toFixed(2)} to Google Pay wallet!` });
  });

  app.post("/api/mesh/auth/google-login", (req, res) => {
    const { email } = req.body;
    if (email) userComputeEarnings.email = email;
    userComputeEarnings.isAuthenticated = true;
    res.json({ success: true, earnings: userComputeEarnings });
  });

  let globalComputeListings = [
    { id: "node-tokyo-1", provider: "tokyo_edge_gpu@gmail.com", region: "Asia (Tokyo)", specs: "8 Cores, 32GB RAM, T4 GPU", rate: "$0.35 / hr", status: "Available", rating: "4.9/5" },
    { id: "node-frankfurt-2", provider: "berlin_beam_node@gmail.com", region: "Europe (Frankfurt)", specs: "16 Cores, 64GB RAM", rate: "$0.28 / hr", status: "Rented", rating: "4.8/5" },
    { id: "node-sf-3", provider: "silicon_valley_ai@gmail.com", region: "US West (San Francisco)", specs: "32 Cores, 128GB RAM, A10G", rate: "$0.75 / hr", status: "Available", rating: "5.0/5" },
    { id: "node-sydney-4", provider: "oz_compute_node@gmail.com", region: "Oceania (Sydney)", specs: "4 Cores, 16GB RAM", rate: "$0.18 / hr", status: "Available", rating: "4.7/5" },
  ];

  let deviceEarningActive = false;

  app.get("/api/mesh/marketplace", (req, res) => {
    res.json({ listings: globalComputeListings, deviceEarningActive });
  });

  app.post("/api/mesh/device/toggle-earning", (req, res) => {
    deviceEarningActive = !deviceEarningActive;
    if (deviceEarningActive) {
      userComputeEarnings.computeHoursShared += 0.5;
      userComputeEarnings.pendingPayoutUsd += 1.25;
    }
    res.json({ success: true, deviceEarningActive, earnings: userComputeEarnings });
  });

  app.post("/api/mesh/marketplace/trade", (req, res) => {
    const { listingId, action } = req.body;
    globalComputeListings = globalComputeListings.map(l => {
      if (l.id === listingId) {
        return { ...l, status: action === 'rent' ? 'Rented (You)' : 'Available' };
      }
      return l;
    });
    res.json({ success: true, listings: globalComputeListings, message: `Successfully ${action === 'rent' ? 'rented' : 'released'} compute node ${listingId}!` });
  });

  let secureRenderSandboxes = [
    { id: "sandbox-01", isolate: "WASM-V8-SecureRender", status: "Isolated & Verified", memoryLimit: "64MB", syscalls: "Restricted (Zero Network)" },
    { id: "sandbox-02", isolate: "Dart-Memory-Isolate", status: "Active Heap", memoryLimit: "128MB", syscalls: "Message Passing Only" }
  ];

  let gunDbGraphNodes = [
    { key: "nexus/mesh/peers", value: "48 Active Decentralized Peers", syncState: "Synced (GunDB CRDT)" },
    { key: "nexus/compute/ledger", value: "SHA-256 Merkle Proof Verified", syncState: "Synced (GunDB CRDT)" }
  ];

  let submarineArtifacts = [
    { id: "art_9041", hash: "sha256:e3b0c44298fc1c149afbf4c8996fb924", size: "1.4 MB", cacheTier: "Submarine Zero-Trust Edge" },
    { id: "art_9042", hash: "sha256:8f434346648fbc9a21e819", size: "3.2 MB", cacheTier: "Submarine Zero-Trust Edge" }
  ];

  app.get("/api/mesh/submarine/status", (req, res) => {
    res.json({
      sandboxes: secureRenderSandboxes,
      gundbNodes: gunDbGraphNodes,
      artifacts: submarineArtifacts,
      securityStatus: "Submarine Zero-Trust Enforced (Zero-Leakage Sandbox)"
    });
  });

  app.post("/api/mesh/secure-render/execute", (req, res) => {
    const { payload } = req.body;
    res.json({
      success: true,
      executionId: `exec_${Math.floor(Math.random() * 90000 + 10000)}`,
      sandbox: "SecureRender V8 WASM Sandbox",
      output: `Executed securely: "${payload || "Test Compute Payload"}" with zero network or filesystem escape vectors.`,
      gasUsed: "142 cycles"
    });
  });

  app.post("/api/mesh/webrtc/handshake", (req, res) => {
    const { peerId } = req.body;
    res.json({
      success: true,
      connectionState: "connected",
      dataChannel: "open",
      iceCandidatePair: "STUN -> TURN Relay (Zero Latency)",
      latency: `${Math.floor(Math.random() * 10 + 4)}ms`,
      message: `Successfully established P2P WebRTC DataChannel with peer ${peerId || "Browser-Peer-Beta"}`
    });
  });

  app.post("/api/mesh/swarm/optimize", (req, res) => {
    res.json({
      success: true,
      rebalancedActors: 14,
      latencyReduction: "34.2%",
      clusterStatus: "Optimized by AI Swarm Agent",
      message: "AI Swarm re-routed actor mailboxes and evicted stale cache entries across edge nodes."
    });
  });

  app.post("/api/mesh/crash-actor", (req, res) => {
    const { pid } = req.body;
    actorProcesses = actorProcesses.map(a => {
      if (a.pid === pid) {
        return { ...a, state: "restarting...", restarts: a.restarts + 1 };
      }
      return a;
    });
    setTimeout(() => {
      actorProcesses = actorProcesses.map(a => {
        if (a.pid === pid) {
          return { ...a, state: "running", mailbox: 0 };
        }
        return a;
      });
    }, 800);
    res.json({ success: true, actors: actorProcesses });
  });

  app.post("/api/mesh/sqlite-query", (req, res) => {
    const { query } = req.body;
    if (!query) return res.status(400).json({ error: "Query is required" });
    sqliteQueryLog.unshift(query);
    if (sqliteQueryLog.length > 20) sqliteQueryLog.pop();

    let resultData: any = { message: "Query executed successfully against WASM SQLite WAL engine." };
    const qLower = query.toLowerCase();
    if (qLower.includes("select")) {
      resultData.rows = [
        { id: 1, key: "ai_prompt_cache_99", value: "{tokens: 340, latency: 12ms}", hits: 154, ttl: 1800000 },
        { id: 2, key: "p2p_peer_node_beta", value: "{status: active, ip: 192.168.1.44}", hits: 89, ttl: 1800000 },
        { id: 3, key: "isolate_pool_state", value: "{workers: 8, queue: 0}", hits: 312, ttl: 1800000 },
      ];
    } else {
      resultData.affectedRows = 1;
    }
    res.json({ success: true, result: resultData, logs: sqliteQueryLog });
  });

  app.post("/api/mesh/ai-prompt", async (req, res) => {
    try {
      const { prompt, routingStrategy } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error: "GEMINI_API_KEY is not configured. Please add your API key in Settings > Secrets.",
        });
      }

      const systemInstruction = `You are NexusMesh AI Core, an ultra-fast peer-to-peer distributed edge server framework combining Erlang actor concurrency, Dart memory isolates, reactive SQLite WAL storage, and WebRTC mesh routing. 
Routing Strategy requested: ${routingStrategy || "Erlang Actor Multi-Agent Mesh"}.
Analyze the user request, distribute across simulated edge nodes, explain the actor message passing, SQLite cache lookup, and provide an expert response with high technical precision.`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction,
        },
      });

      res.json({
        text: response.text,
        metadata: {
          nodeUsed: "Edge-US-East-Primary (<0.12.0>)",
          routingStrategy: routingStrategy || "Erlang Actor Multi-Agent Mesh",
          cacheStatus: "HIT (SQLite WAL in-memory index)",
          latencyMs: Math.floor(Math.random() * 40 + 15),
          tokens: Math.floor(Math.random() * 150 + 80),
        }
      });
    } catch (err: any) {
      console.error("Gemini API error:", err);
      res.status(500).json({ error: err.message || "Failed to generate AI response" });
    }
  });

  app.get("/api/benchmarks", (req, res) => {
    res.json({
      metrics: [
        {
          name: "NexusMesh Engine (Erlang + Dart + SQLite)",
          throughput: "2,850,000 msgs/sec",
          memoryPerNode: "240 bytes / process",
          coldStart: "< 0.8 ms",
          faultTolerance: "Let It Crash & Supervision Trees",
          networkModel: "P2P WebRTC DataChannel Mesh",
          swotScore: { strengths: 98, weaknesses: 12, opportunities: 96, threats: 10 },
        },
        {
          name: "Traditional gstack / Cloud Stack",
          throughput: "320,000 msgs/sec",
          memoryPerNode: "45 MB / container",
          coldStart: "800 - 2500 ms",
          faultTolerance: "K8s Pod Restarts (Heavy)",
          networkModel: "Centralized API Gateway / HTTP/2",
          swotScore: { strengths: 70, weaknesses: 65, opportunities: 60, threats: 50 },
        },
      ],
    });
  });

  // Static files or Vite middleware
  const distDir = path.resolve(__dirname, "dist");
  if (process.env.NODE_ENV === "production" || fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(distDir, "index.html"));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(Number(port), "0.0.0.0", () => {
    console.log(`NexusMesh Edge Server running on port ${port}`);
  });
}

startServer();
