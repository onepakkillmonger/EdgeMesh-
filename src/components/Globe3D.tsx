import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Search, Globe as GlobeIcon, MapPin, Zap, RefreshCw } from "lucide-react";

interface Globe3DProps {
  onSelectLocation?: (location: { name: string; lat: number; lng: number }) => void;
}

export default function Globe3D({ onSelectLocation }: Globe3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPin, setSelectedPin] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const globeGroupRef = useRef<THREE.Group | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  // Predefined global compute nodes & major cities
  const locations = [
    { name: "Tokyo Edge Node, Japan", lat: 35.6762, lng: 139.6503, specs: "8 Cores, T4 GPU • $0.35/hr" },
    { name: "Frankfurt Beam Node, Germany", lat: 50.1109, lng: 8.6821, specs: "16 Cores, 64GB RAM • $0.28/hr" },
    { name: "Silicon Valley AI Node, USA", lat: 37.7749, lng: -122.4194, specs: "32 Cores, A10G • $0.75/hr" },
    { name: "Sydney Compute Pool, Australia", lat: -33.8688, lng: 151.2093, specs: "4 Cores, 16GB RAM • $0.18/hr" },
    { name: "New York Hub, USA", lat: 40.7128, lng: -74.0060, specs: "24 Cores, H100 • $1.20/hr" },
    { name: "London Relay, UK", lat: 51.5074, lng: -0.1278, specs: "12 Cores, 32GB RAM • $0.30/hr" },
  ];

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x020617); // Slate 950

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 3.8);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 2.5);
    sunLight.position.set(5, 3, 5);
    scene.add(sunLight);

    // Globe Group
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);
    globeGroupRef.current = globeGroup;

    // Earth Sphere (Procedural Canvas Texture)
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d")!;
    
    // Deep ocean background
    ctx.fillStyle = "#030712";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw procedural continents
    ctx.fillStyle = "#0f172a";
    // Simple landmass approximations for visual beauty
    ctx.beginPath();
    ctx.ellipse(500, 300, 300, 180, 0, 0, Math.PI * 2); // Americas
    ctx.ellipse(1200, 350, 250, 200, 0, 0, Math.PI * 2); // Eurasia / Africa
    ctx.ellipse(1650, 700, 120, 90, 0, 0, Math.PI * 2); // Australia
    ctx.ellipse(1000, 850, 400, 80, 0, 0, Math.PI * 2); // Antarctica
    ctx.fill();

    // Grid lines / graticule
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2;
    for (let x = 0; x < canvas.width; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 128) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    const earthTexture = new THREE.CanvasTexture(canvas);
    earthTexture.colorSpace = THREE.SRGBColorSpace;

    const globeGeometry = new THREE.SphereGeometry(1, 64, 64);
    const globeMaterial = new THREE.MeshStandardMaterial({
      map: earthTexture,
      roughness: 0.8,
      metalness: 0.2,
      bumpScale: 0.05,
    });
    const globeMesh = new THREE.Mesh(globeGeometry, globeMaterial);
    globeGroup.add(globeMesh);

    // Atmosphere Glow
    const atmosGeometry = new THREE.SphereGeometry(1.04, 64, 64);
    const atmosMaterial = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.6 - dot(vNormal, vec3(0, 0, 1.0)), 2.0);
          gl_FragColor = vec4(0.2, 0.6, 1.0, 1.0) * intensity * 1.5;
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
    });
    const atmosMesh = new THREE.Mesh(atmosGeometry, atmosMaterial);
    globeGroup.add(atmosMesh);

    // Add Pins for Locations
    const pinGeometry = new THREE.SphereGeometry(0.025, 16, 16);
    const pinMaterial = new THREE.MeshBasicMaterial({ color: 0x38bdf8 }); // Cyan

    const convertLatLonToVector3 = (lat: number, lng: number, radius: number) => {
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lng + 180) * (Math.PI / 180);
      const x = -(radius * Math.sin(phi) * Math.cos(theta));
      const z = radius * Math.sin(phi) * Math.sin(theta);
      const y = radius * Math.cos(phi);
      return new THREE.Vector3(x, y, z);
    };

    locations.forEach((loc) => {
      const pos = convertLatLonToVector3(loc.lat, loc.lng, 1.02);
      const pinMesh = new THREE.Mesh(pinGeometry, pinMaterial.clone());
      pinMesh.position.copy(pos);
      pinMesh.userData = loc;
      globeGroup.add(pinMesh);

      // Outer pulsing ring
      const ringGeo = new THREE.RingGeometry(0.03, 0.045, 32);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.7 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.copy(pos);
      ring.lookAt(pos.clone().multiplyScalar(2));
      globeGroup.add(ring);
    });

    // Touch / Mouse Orbit & Squeeze Zoom Controls
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    let zoomLevel = 3.8;

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging || !globeGroupRef.current) return;
      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      globeGroupRef.current.rotation.y += deltaX * 0.005;
      globeGroupRef.current.rotation.x += deltaY * 0.005;

      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (!cameraRef.current) return;
      zoomLevel += e.deltaY * 0.002;
      zoomLevel = Math.max(2.0, Math.min(7.0, zoomLevel));
      cameraRef.current.position.z = zoomLevel;
    };

    // Touch / Squeeze Zoom Support
    let touchStartDist = 0;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging = true;
        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      } else if (e.touches.length === 2) {
        isDragging = false;
        touchStartDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (isDragging && e.touches.length === 1 && globeGroupRef.current) {
        const deltaX = e.touches[0].clientX - previousMousePosition.x;
        const deltaY = e.touches[0].clientY - previousMousePosition.y;
        globeGroupRef.current.rotation.y += deltaX * 0.005;
        globeGroupRef.current.rotation.x += deltaY * 0.005;
        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      } else if (e.touches.length === 2 && cameraRef.current) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const factor = touchStartDist / dist;
        zoomLevel *= factor;
        zoomLevel = Math.max(2.0, Math.min(7.0, zoomLevel));
        cameraRef.current.position.z = zoomLevel;
        touchStartDist = dist;
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    domEl.addEventListener("wheel", onWheel, { passive: false });
    domEl.addEventListener("touchstart", onTouchStart);
    domEl.addEventListener("touchmove", onTouchMove);

    // Animation Loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      if (!isDragging && globeGroupRef.current) {
        globeGroupRef.current.rotation.y += 0.001; // slow auto-rotation
      }
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!mountRef.current || !renderer || !camera) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      domEl.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      domEl.removeEventListener("wheel", onWheel);
      domEl.removeEventListener("touchstart", onTouchStart);
      domEl.removeEventListener("touchmove", onTouchMove);
      renderer.dispose();
      if (container.contains(domEl)) container.removeChild(domEl);
    };
  }, []);

  // Handle address / location search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);

    setTimeout(() => {
      const q = searchQuery.toLowerCase();
      const found = locations.find(l => l.name.toLowerCase().includes(q) || l.specs.toLowerCase().includes(q)) || {
        name: searchQuery,
        lat: (Math.random() * 80 - 40),
        lng: (Math.random() * 360 - 180),
        specs: "Custom Geocoded Node • $0.30/hr"
      };

      setSelectedPin(found);
      setIsSearching(false);
      if (onSelectLocation) onSelectLocation(found);

      // Rotate globe towards coordinates
      if (globeGroupRef.current) {
        globeGroupRef.current.rotation.y = -found.lng * (Math.PI / 180);
        globeGroupRef.current.rotation.x = found.lat * (Math.PI / 180);
      }
    }, 400);
  };

  return (
    <div className="relative w-full h-[500px] bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl flex flex-col">
      {/* Search GUI Overlay */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-col md:flex-row gap-3 items-center justify-between pointer-events-none">
        <form onSubmit={handleSearch} className="flex items-center space-x-2 bg-slate-900/90 backdrop-blur border border-slate-700/80 rounded-xl px-3 py-2 w-full md:w-96 shadow-xl pointer-events-auto">
          <Search className="w-4 h-4 text-cyan-400 shrink-0" />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search address, city, or compute node..."
            className="w-full bg-transparent text-xs text-white focus:outline-none placeholder-slate-400"
          />
          <button type="submit" disabled={isSearching} className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold transition shrink-0">
            {isSearching ? "Locating..." : "Find"}
          </button>
        </form>

        <div className="hidden md:flex items-center space-x-2 bg-slate-900/80 backdrop-blur border border-slate-800 px-3 py-1.5 rounded-lg text-xs text-slate-300 pointer-events-auto">
          <GlobeIcon className="w-3.5 h-3.5 text-cyan-400" />
          <span>Touch / Pinch / Squeeze to Zoom Globe</span>
        </div>
      </div>

      {/* 3D Canvas Container */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Selected Location Info Card */}
      {selectedPin && (
        <div className="absolute bottom-4 left-4 right-4 md:right-auto md:w-96 z-20 bg-slate-900/90 backdrop-blur border border-cyan-500/40 p-4 rounded-xl shadow-2xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-cyan-400 flex items-center space-x-1.5">
              <MapPin className="w-4 h-4" />
              <span>{selectedPin.name}</span>
            </span>
            <button onClick={() => setSelectedPin(null)} className="text-slate-400 hover:text-white text-xs">✕</button>
          </div>
          <p className="text-xs text-slate-300 font-mono">{selectedPin.specs}</p>
          <div className="pt-2 border-t border-slate-800 flex justify-between text-[11px] text-slate-400">
            <span>Lat: {selectedPin.lat?.toFixed(2)}° • Lng: {selectedPin.lng?.toFixed(2)}°</span>
            <span className="text-emerald-400 font-semibold">Active Peer Node</span>
          </div>
        </div>
      )}
    </div>
  );
}
