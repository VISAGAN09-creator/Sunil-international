import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Boxes, Container, Forklift, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import "./Warehouse3DExplorer.css";

export type WarehouseZoneId = "receiving" | "storage" | "handling" | "dispatch";

interface WarehouseZone {
  id: WarehouseZoneId;
  code: string;
  label: string;
  title: string;
  summary: string;
  specs: string[];
  stillSrc: string;
  cameraPos: [number, number, number];
  targetPos: [number, number, number];
  svgCoords: { x: number; y: number };
}

const WAREHOUSE_ZONES: ReadonlyArray<WarehouseZone> = [
  {
    id: "receiving",
    code: "01",
    label: "Receiving",
    title: "Container Dock & Inward Staging",
    summary:
      "Raised concrete loading bays and wide roller shutters built for container de-stuffing, inward tallying, and dock-level unloading.",
    specs: ["Container de-stuffing & stuffing", "Dedicated truck parking & movement", "Systematic inward documentation"],
    stillSrc: "/frames/stills/still-01.jpg",
    cameraPos: [-10, 7.5, 11],
    targetPos: [-4.5, 1.2, 2.5],
    svgCoords: { x: 148, y: 268 },
  },
  {
    id: "storage",
    code: "02",
    label: "Storage",
    title: "Clear-Span Covered & Open-Yard Bays",
    summary:
      "Approx. 100,000 sq. ft. of operational covered warehouse space plus open-yard storage for bulk sacks, industrial drums, cartons, and timber crates.",
    specs: ["~100,000 sq. ft. covered storage", "Additional open-yard capacity", "General, bulk & dedicated bays"],
    stillSrc: "/frames/stills/still-05.jpg",
    cameraPos: [9.5, 8, -9],
    targetPos: [2.2, 1.8, -1.8],
    svgCoords: { x: 300, y: 185 },
  },
  {
    id: "handling",
    code: "03",
    label: "Handling",
    title: "OM DVX30 Forklifts & Floor Crew",
    summary:
      "In-house material-handling equipment led by four industrial forklifts, 24 trained labour personnel, and 6 experienced shop-floor supervisors.",
    specs: ["4 in-house forklifts (OM DVX30)", "24 operational labour personnel", "Palletization & cross-docking"],
    stillSrc: "/frames/stills/still-03.jpg",
    cameraPos: [0.5, 6.2, 9.5],
    targetPos: [0.2, 1.1, 0.8],
    svgCoords: { x: 266, y: 248 },
  },
  {
    id: "dispatch",
    code: "04",
    label: "Dispatch",
    title: "Supervisor Control & Port Corridor",
    summary:
      "Guarded premises with CCTV surveillance, burglar alarm, and supervisor cabin overlooking outward dispatch toward Chennai Port and CFS hubs.",
    specs: ["CCTV surveillance & burglar alarm", "6 shop-floor supervisors", "Puzhal & Manali port access"],
    stillSrc: "/frames/stills/still-06.jpg",
    cameraPos: [12, 7.2, 10.5],
    targetPos: [4.8, 1.3, 2.8],
    svgCoords: { x: 432, y: 256 },
  },
];

const DEFAULT_CAMERA_POS: [number, number, number] = [14.5, 11.2, 15.5];
const DEFAULT_TARGET_POS: [number, number, number] = [0, 1.2, 0];

function detectWebGLSupport() {
  if (typeof document === "undefined" || typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

export default function Warehouse3DExplorer() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglReady] = useState(() => detectWebGLSupport());
  const [activeZoneId, setActiveZoneId] = useState<WarehouseZoneId>("handling");
  const [hoveredZoneId, setHoveredZoneId] = useState<WarehouseZoneId | null>(null);
  const cameraGoalRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
    active: boolean;
  }>({
    pos: new THREE.Vector3(...DEFAULT_CAMERA_POS),
    target: new THREE.Vector3(...DEFAULT_TARGET_POS),
    active: false,
  });

  const activeZone =
    WAREHOUSE_ZONES.find((z) => z.id === activeZoneId) ?? WAREHOUSE_ZONES[0];

  const focusZone = (zoneId: WarehouseZoneId) => {
    setActiveZoneId(zoneId);
    const zone = WAREHOUSE_ZONES.find((z) => z.id === zoneId);
    if (zone) {
      cameraGoalRef.current = {
        pos: new THREE.Vector3(...zone.cameraPos),
        target: new THREE.Vector3(...zone.targetPos),
        active: true,
      };
    }
  };

  const resetView = () => {
    cameraGoalRef.current = {
      pos: new THREE.Vector3(...DEFAULT_CAMERA_POS),
      target: new THREE.Vector3(...DEFAULT_TARGET_POS),
      active: true,
    };
  };

  useEffect(() => {
    if (!webglReady) return;
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#101820");
    scene.fog = new THREE.FogExp2("#101820", 0.022);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    camera.position.set(...DEFAULT_CAMERA_POS);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 7;
    controls.maxDistance = 28;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.target.set(...DEFAULT_TARGET_POS);
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.45;

    controls.addEventListener("start", () => {
      controls.autoRotate = false;
      cameraGoalRef.current.active = false;
    });

    // Lighting
    const hemi = new THREE.HemisphereLight("#dbeafe", "#0b1f44", 1.15);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight("#ffffff", 1.45);
    sun.position.set(14, 22, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 55;
    sun.shadow.camera.left = -16;
    sun.shadow.camera.right = 16;
    sun.shadow.camera.top = 16;
    sun.shadow.camera.bottom = -16;
    scene.add(sun);

    const rimLight = new THREE.DirectionalLight("#60a5fa", 0.65);
    rimLight.position.set(-14, 10, -12);
    scene.add(rimLight);

    // Ground grid & warehouse concrete slab
    const grid = new THREE.GridHelper(38, 38, "#1e4b8f", "#10284d");
    grid.position.y = -0.02;
    scene.add(grid);

    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.24, 11),
      new THREE.MeshStandardMaterial({ color: "#1a2f4d", roughness: 0.85, metalness: 0.1 }),
    );
    slab.position.set(0, -0.12, 0);
    slab.receiveShadow = true;
    scene.add(slab);

    // Painted floor aisle stripes
    const stripeMat = new THREE.MeshBasicMaterial({ color: "#f58220" });
    [-1.4, 1.4].forEach((z) => {
      const line = new THREE.Mesh(new THREE.BoxGeometry(14, 0.02, 0.1), stripeMat);
      line.position.set(0, 0.01, z);
      scene.add(line);
    });

    // Structural Clear-Span Steel Trusses & Blue Columns (cutaway view)
    const steelMat = new THREE.MeshStandardMaterial({ color: "#004db2", metalness: 0.45, roughness: 0.35 });
    const trussMat = new THREE.MeshStandardMaterial({ color: "#93c5fd", metalness: 0.6, roughness: 0.3 });
    [-6.8, -2.3, 2.3, 6.8].forEach((x) => {
      [-4.8, 4.8].forEach((z) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.6, 0.28), steelMat);
        col.position.set(x, 2.3, z);
        col.castShadow = true;
        scene.add(col);
      });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 9.8), trussMat);
      beam.position.set(x, 4.65, 0);
      scene.add(beam);
    });

    // Back & Side Translucent Cladding + Partial Cutaway Roof Skylights
    const wallMat = new THREE.MeshStandardMaterial({
      color: "#0e3b7a",
      transparent: true,
      opacity: 0.32,
      roughness: 0.4,
    });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(14.2, 4.5, 0.16), wallMat);
    backWall.position.set(0, 2.25, -4.9);
    scene.add(backWall);

    const skylightMat = new THREE.MeshStandardMaterial({
      color: "#bfdbfe",
      transparent: true,
      opacity: 0.18,
      emissive: "#1d4ed8",
      emissiveIntensity: 0.3,
    });
    const roof = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.12, 10.2), skylightMat);
    roof.position.set(0, 4.82, 0);
    scene.add(roof);

    // Clickable Zone Registry
    const clickableMeshes: THREE.Object3D[] = [];
    const zoneRings: Record<WarehouseZoneId, THREE.Mesh> = {} as Record<WarehouseZoneId, THREE.Mesh>;

    const tagZone = (obj: THREE.Object3D, zoneId: WarehouseZoneId) => {
      obj.traverse((child) => {
        child.userData.zoneId = zoneId;
        if ((child as THREE.Mesh).isMesh) {
          clickableMeshes.push(child);
        }
      });
    };

    const addBeaconRing = (zoneId: WarehouseZoneId, x: number, z: number) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.9, 1.15, 32),
        new THREE.MeshBasicMaterial({
          color: zoneId === activeZoneId ? "#f58220" : "#60a5fa",
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
        }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(x, 0.03, z);
      ring.userData.zoneId = zoneId;
      clickableMeshes.push(ring);
      scene.add(ring);
      zoneRings[zoneId] = ring;
    };

    // === ZONE 01: RECEIVING (Dock Bay + Container Truck) ===
    const receivingGroup = new THREE.Group();
    const dockPlatform = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.5, 4.2),
      new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.8 }),
    );
    dockPlatform.position.set(-5.4, 0.25, 2.4);
    dockPlatform.castShadow = true;
    dockPlatform.receiveShadow = true;
    receivingGroup.add(dockPlatform);

    // Container Truck Trailer + Cab
    const trailer = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 1.8, 1.6),
      new THREE.MeshStandardMaterial({ color: "#004db2", roughness: 0.4 }),
    );
    trailer.position.set(-8.6, 1.25, 2.4);
    trailer.castShadow = true;
    receivingGroup.add(trailer);

    const cab = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.35, 1.5),
      new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.35 }),
    );
    cab.position.set(-10.85, 1.0, 2.4);
    cab.castShadow = true;
    receivingGroup.add(cab);

    const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.25, 16);
    const wheelMat = new THREE.MeshStandardMaterial({ color: "#0f172a" });
    [
      [-7.6, 0.32, 1.65],
      [-7.6, 0.32, 3.15],
      [-9.6, 0.32, 1.65],
      [-9.6, 0.32, 3.15],
      [-11.0, 0.32, 1.65],
      [-11.0, 0.32, 3.15],
    ].forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, wy, wz);
      receivingGroup.add(w);
    });

    tagZone(receivingGroup, "receiving");
    scene.add(receivingGroup);
    addBeaconRing("receiving", -5.2, 2.4);

    // === ZONE 02: STORAGE (Pallet Racks, White Bulk Sacks & Blue Drums) ===
    const storageGroup = new THREE.Group();
    const rackPostMat = new THREE.MeshStandardMaterial({ color: "#1d4ed8", metalness: 0.5 });
    const sackMat = new THREE.MeshStandardMaterial({ color: "#f1f5f9", roughness: 0.75 });
    const cartonMat = new THREE.MeshStandardMaterial({ color: "#c29b6c", roughness: 0.8 });
    const drumMat = new THREE.MeshStandardMaterial({ color: "#0284c7", roughness: 0.35 });

    // Multi-tier Pallet Rack Row
    [-1.2, 2.4, 5.4].forEach((rx) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.8, 1.4), rackPostMat);
      frame.position.set(rx, 1.4, -3.2);
      frame.castShadow = true;
      storageGroup.add(frame);

      [0.85, 1.95, 2.95].forEach((tierY, tIdx) => {
        const cargo = new THREE.Mesh(
          new THREE.BoxGeometry(2.15, 0.72, 1.25),
          tIdx % 2 === 0 ? sackMat : cartonMat,
        );
        cargo.position.set(rx, tierY, -3.2);
        cargo.castShadow = true;
        storageGroup.add(cargo);
      });
    });

    // Stacked Blue Industrial Drums (matching real video!)
    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < 3; col += 1) {
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.85, 14), drumMat);
        drum.position.set(-4.6 + col * 0.65, 0.42 + row * 0.86, -3.1);
        drum.castShadow = true;
        storageGroup.add(drum);
      }
    }

    tagZone(storageGroup, "storage");
    scene.add(storageGroup);
    addBeaconRing("storage", 2.0, -2.8);

    // === ZONE 03: HANDLING (Yellow OM DVX30 Forklift + Lifted Pallet) ===
    const handlingGroup = new THREE.Group();
    const forkYellow = new THREE.MeshStandardMaterial({ color: "#f59e0b", roughness: 0.4, metalness: 0.2 });
    const forkDark = new THREE.MeshStandardMaterial({ color: "#111827", roughness: 0.6 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.85, 1.05), forkYellow);
    body.position.set(0.1, 0.62, 0.3);
    body.castShadow = true;
    handlingGroup.add(body);

    const cage = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.0, 0.98), forkDark);
    cage.position.set(-0.05, 1.45, 0.3);
    cage.castShadow = true;
    handlingGroup.add(cage);

    const mast = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.2, 0.92), forkDark);
    mast.position.set(1.05, 1.25, 0.3);
    mast.castShadow = true;
    handlingGroup.add(mast);

    [-0.28, 0.28].forEach((fz) => {
      const fork = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.14), forkDark);
      fork.position.set(1.65, 0.35, 0.3 + fz);
      handlingGroup.add(fork);
    });

    const carriedPallet = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.95), sackMat);
    carriedPallet.position.set(1.68, 0.72, 0.3);
    carriedPallet.castShadow = true;
    handlingGroup.add(carriedPallet);

    [
      [-0.45, 0.28, -0.25],
      [-0.45, 0.28, 0.85],
      [0.65, 0.32, -0.25],
      [0.65, 0.32, 0.85],
    ].forEach(([wx, wy, wz]) => {
      const fw = new THREE.Mesh(new THREE.CylinderGeometry(wy, wy, 0.2, 14), forkDark);
      fw.rotation.x = Math.PI / 2;
      fw.position.set(wx, wy, wz);
      handlingGroup.add(fw);
    });

    tagZone(handlingGroup, "handling");
    scene.add(handlingGroup);
    addBeaconRing("handling", 0.4, 0.3);

    // === ZONE 04: DISPATCH (Supervisor Cabin & Security Mast) ===
    const dispatchGroup = new THREE.Group();
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 2.2, 2.4),
      new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.45 }),
    );
    cabin.position.set(5.2, 1.1, 2.6);
    cabin.castShadow = true;
    dispatchGroup.add(cabin);

    const glassWindow = new THREE.Mesh(
      new THREE.BoxGeometry(2.7, 0.95, 1.6),
      new THREE.MeshStandardMaterial({ color: "#38bdf8", transparent: true, opacity: 0.65 }),
    );
    glassWindow.position.set(5.2, 1.35, 2.6);
    dispatchGroup.add(glassWindow);

    const cctvPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 3.8, 10),
      new THREE.MeshStandardMaterial({ color: "#94a3b8", metalness: 0.7 }),
    );
    cctvPole.position.set(6.7, 1.9, 3.9);
    dispatchGroup.add(cctvPole);

    const cctvBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 12, 12),
      new THREE.MeshBasicMaterial({ color: "#f58220" }),
    );
    cctvBeacon.position.set(6.7, 3.85, 3.9);
    dispatchGroup.add(cctvBeacon);

    tagZone(dispatchGroup, "dispatch");
    scene.add(dispatchGroup);
    addBeaconRing("dispatch", 5.2, 2.6);

    // Raycasting for Hover & Click on 3D Zones
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const getHitZone = (clientX: number, clientY: number): WarehouseZoneId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      pointer.y = -((clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      const hit = hits.find((h) => h.object.userData?.zoneId);
      return (hit?.object.userData?.zoneId as WarehouseZoneId | undefined) ?? null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const hit = getHitZone(e.clientX, e.clientY);
      setHoveredZoneId(hit);
      renderer.domElement.style.cursor = hit ? "pointer" : "grab";
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moved > 6) return;
      const hit = getHitZone(e.clientX, e.clientY);
      if (hit) {
        controls.autoRotate = false;
        focusZone(hit);
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      const nextW = container.clientWidth || 720;
      const nextH = container.clientHeight || 480;
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Gentle subtle bob on forklift load & pulse on active beacon ring
      carriedPallet.position.y = 0.72 + Math.sin(t * 2.2) * 0.04;
      (Object.entries(zoneRings) as [WarehouseZoneId, THREE.Mesh][]).forEach(([id, ring]) => {
        const isCurrent = id === activeZoneId;
        const mat = ring.material as THREE.MeshBasicMaterial;
        mat.color.set(isCurrent ? "#f58220" : "#60a5fa");
        const pulse = isCurrent ? 1 + Math.sin(t * 4) * 0.12 : 1;
        ring.scale.set(pulse, pulse, 1);
      });

      if (cameraGoalRef.current.active) {
        camera.position.lerp(cameraGoalRef.current.pos, 0.08);
        controls.target.lerp(cameraGoalRef.current.target, 0.08);
        if (camera.position.distanceTo(cameraGoalRef.current.pos) < 0.08) {
          cameraGoalRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglReady]);

  const zoneIcon = (id: WarehouseZoneId) => {
    if (id === "receiving") return Container;
    if (id === "storage") return Boxes;
    if (id === "handling") return Forklift;
    return ShieldCheck;
  };

  return (
    <section className="section w3d-section" id="warehouse-3d" aria-labelledby="w3d-heading">
      <div className="wrap">
        <div className="w3d-header">
          <div>
            <span className="section-eyebrow section-eyebrow--light">Interactive 3D Facility</span>
            <h2 id="w3d-heading">Explore our warehouse zones in 3D</h2>
            <p>
              Drag to orbit around the facility model and click any operational zone (Receiving,
              Storage, Handling, or Dispatch) to inspect how cargo moves through Sunil International.
            </p>
          </div>
          <button type="button" className="btn btn--cta-ghost btn--sm" onClick={resetView}>
            <RotateCcw size={15} aria-hidden="true" />
            <span>Reset 3D view</span>
          </button>
        </div>

        <div className="w3d-grid">
          <div className="w3d-viewport-card">
            {webglReady ? (
              <div
                ref={mountRef}
                className="w3d-canvas-host"
                role="region"
                aria-label="Interactive 3D warehouse model. Drag to rotate or click a zone."
              />
            ) : (
              <Fallback2DWarehouseSvg
                zones={WAREHOUSE_ZONES}
                activeZoneId={activeZoneId}
                onSelectZone={focusZone}
              />
            )}
            <div className="w3d-viewport-hint">
              <span>
                {webglReady
                  ? hoveredZoneId
                    ? `Click to inspect ${WAREHOUSE_ZONES.find((z) => z.id === hoveredZoneId)?.label}`
                    : "Drag to rotate · Scroll to zoom · Click glowing rings"
                  : "Interactive 2D Facility Blueprint · Click any zone marker"}
              </span>
            </div>
          </div>

          <div className="w3d-panel">
            <div className="w3d-zone-tabs" role="tablist" aria-label="Warehouse zones">
              {WAREHOUSE_ZONES.map((zone) => {
                const Icon = zoneIcon(zone.id);
                const selected = zone.id === activeZoneId;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    className={`w3d-zone-tab${selected ? " is-active" : ""}`}
                    onClick={() => focusZone(zone.id)}
                  >
                    <Icon size={16} aria-hidden="true" />
                    <span>
                      {zone.code} {zone.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <article className="w3d-info-card" key={activeZone.id}>
              <div className="w3d-info-media">
                <img
                  src={activeZone.stillSrc}
                  alt={`${activeZone.title} at Sunil International`}
                  loading="lazy"
                />
                <span className="w3d-info-badge">
                  Zone {activeZone.code} · {activeZone.label}
                </span>
              </div>
              <div className="w3d-info-body">
                <h3>{activeZone.title}</h3>
                <p>{activeZone.summary}</p>
                <ul className="w3d-specs-list">
                  {activeZone.specs.map((spec) => (
                    <li key={spec}>{spec}</li>
                  ))}
                </ul>
                <Link className="btn btn--primary btn--sm" to="/contact">
                  <Truck size={15} aria-hidden="true" />
                  <span>Enquire for {activeZone.label.toLowerCase()}</span>
                </Link>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}

function Fallback2DWarehouseSvg({
  zones,
  activeZoneId,
  onSelectZone,
}: {
  zones: ReadonlyArray<WarehouseZone>;
  activeZoneId: WarehouseZoneId;
  onSelectZone: (id: WarehouseZoneId) => void;
}) {
  return (
    <div className="w3d-fallback-2d" role="region" aria-label="Interactive 2D warehouse floorplan">
      <svg viewBox="0 0 560 360" className="w3d-fallback-svg" fill="none">
        <polygon points="280,36 520,174 280,312 40,174" fill="#10284d" stroke="#2563eb" strokeWidth="1.5" />
        <polygon points="150,150 280,224 410,150 280,76" fill="#004db2" fillOpacity="0.45" stroke="#60a5fa" strokeWidth="1.5" />
        <polygon points="150,150 280,224 280,264 150,190" fill="#0b2859" stroke="#3b82f6" />
        <polygon points="280,224 410,150 410,190 280,264" fill="#143b7a" stroke="#3b82f6" />
        {zones.map((zone) => {
          const active = zone.id === activeZoneId;
          return (
            <g
              key={zone.id}
              className="w3d-svg-hotspot"
              onClick={() => onSelectZone(zone.id)}
              style={{ cursor: "pointer" }}
            >
              <circle
                cx={zone.svgCoords.x}
                cy={zone.svgCoords.y}
                r={active ? 22 : 16}
                fill={active ? "#f58220" : "#004db2"}
                fillOpacity="0.28"
              />
              <circle
                cx={zone.svgCoords.x}
                cy={zone.svgCoords.y}
                r={12}
                fill={active ? "#f58220" : "#004db2"}
                stroke="#ffffff"
                strokeWidth="2"
              />
              <text
                x={zone.svgCoords.x}
                y={zone.svgCoords.y + 4}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="10"
                fontWeight="700"
              >
                {zone.code}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
