import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, MousePointerClick, Pause, Phone, Play } from "lucide-react";
import { Link } from "react-router-dom";
import "./WarehouseWalkthroughCanvas.css";

const TOTAL_FRAMES = 115;

const frameUrl = (index: number) =>
  `/frames/frame-${String(Math.min(Math.max(index + 1, 1), TOTAL_FRAMES)).padStart(3, "0")}.jpg`;

const STAGE_CAPTIONS = [
  {
    code: "01",
    label: "RECEIVE",
    title: "Bay entrance & inward staging",
    range: [0, 0.26] as const,
  },
  {
    code: "02",
    label: "STORE",
    title: "Drums, cartons & bulk sacks",
    range: [0.26, 0.52] as const,
  },
  {
    code: "03",
    label: "HANDLE",
    title: "OM DVX30 forklifts on floor",
    range: [0.52, 0.78] as const,
  },
  {
    code: "04",
    label: "DISPATCH",
    title: "~100,000 sq. ft. port-ready hall",
    range: [0.78, 1.01] as const,
  },
];

export interface WarehouseWalkthroughCanvasProps {
  heading?: string;
  subheading?: string;
  description?: string;
  ctaUrl?: string;
  ctaText?: string;
  headingId?: string;
}

function detectWebGL() {
  if (typeof document === "undefined" || typeof window === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    return Boolean(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}

export default function WarehouseWalkthroughCanvas(props: WarehouseWalkthroughCanvasProps) {
  const prefersReducedMotion = useReducedMotion();
  const [webglReady] = useState(() => detectWebGL());
  const canAnimate =
    !prefersReducedMotion &&
    webglReady &&
    typeof window !== "undefined" &&
    typeof IntersectionObserver !== "undefined";

  if (!canAnimate) {
    return <StaticWalkthroughHero {...props} />;
  }
  return <ThreeDWalkthroughHero {...props} />;
}

function StaticWalkthroughHero({
  heading = "Your Trusted Warehousing Partner in Chennai",
  subheading = "Puzhal & Manali, Chennai · ~100,000 sq. ft. Covered & Open-Yard Storage",
  ctaUrl = "/contact",
  ctaText = "Request a Warehouse Quotation",
  headingId = "hero-h",
}: WarehouseWalkthroughCanvasProps) {
  const stage = STAGE_CAPTIONS[0];
  return (
    <section className="hero wv-hero wv-hero--static" aria-labelledby={headingId}>
      <div className="wv-sticky">
        <div className="wv-canvas-stage">
          <img
            src="/frames/frame-001.jpg"
            alt="Sunil International warehouse entrance and storage aisle"
            className="wv-base-still"
          />
          <div className="wv-bottom-scrim" aria-hidden="true" />
        </div>

        <div className="wrap wv-overlay-bottom">
          <div className="wv-brand-block">
            <span className="wv-tag">SUNIL INTERNATIONAL · 3D FACILITY WALKTHROUGH</span>
            <h1 id={headingId} className="wv-title">
              {heading}
            </h1>
            <p className="wv-subtitle">{subheading}</p>
            <div className="wv-pill-row">
              <Link className="wv-pill wv-pill--primary" to={ctaUrl}>
                <span>{ctaText}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <a className="wv-pill wv-pill--ghost" href="#warehouse-3d">
                <MousePointerClick size={15} aria-hidden="true" />
                <span>Explore 3D Model</span>
              </a>
              <a className="wv-pill wv-pill--ghost" href="tel:+919884006552">
                <Phone size={14} aria-hidden="true" />
                <span>Call +91 98840 06552</span>
              </a>
            </div>
          </div>

          <div className="wv-stage-chip">
            <span className="wv-stage-code">{stage.code}</span>
            <div className="wv-stage-chip-text">
              <strong>{stage.label}</strong>
              <span>{stage.title}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ThreeDWalkthroughHero({
  heading = "Your Trusted Warehousing Partner in Chennai",
  subheading = "Puzhal & Manali, Chennai · ~100,000 sq. ft. Covered & Open-Yard Storage",
  ctaUrl = "/contact",
  ctaText = "Request a Warehouse Quotation",
  headingId = "hero-h",
}: WarehouseWalkthroughCanvasProps) {
  const trackRef = useRef<HTMLElement>(null);
  const stageHostRef = useRef<HTMLDivElement>(null);

  const scrollProgressRef = useRef(0);
  const autoPlayRef = useRef(true);
  const autoProgressRef = useRef(0);
  const mouseTargetRef = useRef({ x: 0, y: 0 });
  const activeStageRef = useRef(0);
  const frameDisplayRef = useRef(1);

  const [autoPlay, setAutoPlay] = useState(true);
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [frameDisplay, setFrameDisplay] = useState(1);
  const [stageReady, setStageReady] = useState(false);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const watermarkOpacity = useTransform(scrollYProgress, [0.68, 0.88], [0, 1]);
  const watermarkY = useTransform(scrollYProgress, [0.68, 0.92], [32, 0]);
  const progressBarScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    scrollProgressRef.current = Math.max(0, Math.min(1, latest));
  });

  useEffect(() => {
    autoPlayRef.current = autoPlay;
  }, [autoPlay]);

  useEffect(() => {
    const container = stageHostRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth || 1280;
    const height = container.clientHeight || window.innerHeight || 720;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#07152e");
    scene.fog = new THREE.FogExp2("#07152e", 0.045);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 60);
    camera.position.set(0, 0.12, 5.4);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.NoToneMapping;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Preload real walkthrough frames as WebGL textures
    const textureLoader = new THREE.TextureLoader();
    const textures: (THREE.Texture | null)[] = Array(TOTAL_FRAMES).fill(null);

    const loadTex = (index: number) => {
      if (index < 0 || index >= TOTAL_FRAMES || textures[index]) return;
      const tex = textureLoader.load(frameUrl(index), () => {
        if (index === 0) setStageReady(true);
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      textures[index] = tex;
    };

    // Load key frames immediately, then fill sequentially
    [0, 1, 2, 12, 24, 38, 54, 72, 92, 114].forEach(loadTex);
    let loadCursor = 0;
    const loaderTimer = window.setInterval(() => {
      for (let k = 0; k < 5 && loadCursor < TOTAL_FRAMES; k += 1) {
        loadTex(loadCursor);
        loadCursor += 1;
      }
      if (loadCursor >= TOTAL_FRAMES) {
        window.clearInterval(loaderTimer);
      }
    }, 55);

    // 3D Video Plane sized cleanly to 16:9 with 12% margin for 3D camera banking
    const videoUniforms = {
      uTexA: { value: textures[0] },
      uTexB: { value: textures[0] },
      uMix: { value: 0 },
    };

    const videoMaterial = new THREE.ShaderMaterial({
      uniforms: videoUniforms,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uTexA;
        uniform sampler2D uTexB;
        uniform float uMix;
        varying vec2 vUv;
        void main() {
          vec4 colA = texture2D(uTexA, vUv);
          vec4 colB = texture2D(uTexB, vUv);
          gl_FragColor = mix(colA, colB, uMix);
        }
      `,
    });

    // Curved subtle 3D cinema screen (exact 16:9) for natural spatial depth around the drone camera
    const screenGeo = new THREE.PlaneGeometry(16.8, 9.45, 24, 1);
    const posAttr = screenGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i += 1) {
      const px = posAttr.getX(i);
      const curveZ = (px * px) * 0.014;
      posAttr.setZ(i, curveZ);
    }
    screenGeo.computeVertexNormals();

    const videoScreen = new THREE.Mesh(screenGeo, videoMaterial);
    videoScreen.position.set(0, 0.1, -3.6);
    scene.add(videoScreen);

    // 3D Architectural Portal Ribs flying past camera along Z-depth (true 3D warehouse tunnel!)
    const tunnelRibs: THREE.LineLoop[] = [];
    const ribMat = new THREE.LineBasicMaterial({
      color: "#60a5fa",
      transparent: true,
      opacity: 0.34,
    });
    const ribPoints = [
      new THREE.Vector3(-6.2, -3.1, 0),
      new THREE.Vector3(-6.2, 2.4, 0),
      new THREE.Vector3(0, 3.6, 0),
      new THREE.Vector3(6.2, 2.4, 0),
      new THREE.Vector3(6.2, -3.1, 0),
    ];
    const ribGeo = new THREE.BufferGeometry().setFromPoints(ribPoints);
    const RIB_COUNT = 6;
    for (let r = 0; r < RIB_COUNT; r += 1) {
      const rib = new THREE.LineLoop(ribGeo, ribMat);
      rib.position.z = -2.8 + r * 1.45;
      scene.add(rib);
      tunnelRibs.push(rib);
    }

    // Subtle 3D Floor Perspective Grid below camera
    const floorGrid = new THREE.GridHelper(24, 24, "#1d4ed8", "#0f274d");
    floorGrid.position.set(0, -3.05, 0.5);
    (floorGrid.material as THREE.Material).transparent = true;
    (floorGrid.material as THREE.Material).opacity = 0.25;
    scene.add(floorGrid);

    // 3D Volumetric Dust-Light Particles drifting toward camera in 3D space
    const PARTICLE_COUNT = 130;
    const pPositions = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      pPositions[i * 3] = (Math.random() - 0.5) * 14;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 7.5;
      pPositions[i * 3 + 2] = -3.2 + Math.random() * 8.2;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: "#dbeafe",
      size: 0.055,
      transparent: true,
      opacity: 0.55,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const getLoadedTexture = (idx: number): THREE.Texture | null => {
      if (textures[idx]?.image) return textures[idx];
      for (let off = 1; off < TOTAL_FRAMES; off += 1) {
        if (textures[idx - off]?.image) return textures[idx - off];
        if (textures[idx + off]?.image) return textures[idx + off];
      }
      return null;
    };

    const onResize = () => {
      const nextW = container.clientWidth || window.innerWidth || 1280;
      const nextH = container.clientHeight || window.innerHeight || 720;
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      // Hybrid Drive: Auto-fly gently while at top (scroll < 0.03), 1:1 scroll-driven as visitor scrolls
      const scrollP = scrollProgressRef.current;
      let activeProgress = scrollP;

      if (scrollP < 0.03) {
        if (autoPlayRef.current) {
          autoProgressRef.current = (autoProgressRef.current + dt / 18) % 1;
        }
        activeProgress = autoProgressRef.current;
      } else {
        autoProgressRef.current = scrollP;
        activeProgress = scrollP;
      }

      const exactFrame = activeProgress * (TOTAL_FRAMES - 1);
      const idxA = Math.min(TOTAL_FRAMES - 1, Math.floor(exactFrame));
      const idxB = Math.min(TOTAL_FRAMES - 1, idxA + 1);
      const mixAmt = exactFrame - idxA;

      const texA = getLoadedTexture(idxA);
      const texB = getLoadedTexture(idxB) ?? texA;
      if (texA) {
        videoUniforms.uTexA.value = texA;
        videoUniforms.uTexB.value = texB;
        videoUniforms.uMix.value = texA === texB ? 0 : mixAmt;
      }

      // Sync React HUD efficiently only when index/stage actually changes
      const displayIdx = idxA + 1;
      if (displayIdx !== frameDisplayRef.current) {
        frameDisplayRef.current = displayIdx;
        setFrameDisplay(displayIdx);
      }
      const nextStage = STAGE_CAPTIONS.findIndex(
        (s) => activeProgress >= s.range[0] && activeProgress < s.range[1],
      );
      if (nextStage !== -1 && nextStage !== activeStageRef.current) {
        activeStageRef.current = nextStage;
        setActiveStageIdx(nextStage);
      }

      // 3D Camera Drone Motion (smooth mouse parallax + forward Z push-in + subtle roll bank)
      const targetCamX = mouseTargetRef.current.x * 0.55;
      const targetCamY = 0.12 + mouseTargetRef.current.y * -0.35;
      const targetCamZ = 5.45 - activeProgress * 0.95;

      camera.position.x += (targetCamX - camera.position.x) * 0.06;
      camera.position.y += (targetCamY - camera.position.y) * 0.06;
      camera.position.z += (targetCamZ - camera.position.z) * 0.08;
      camera.lookAt(mouseTargetRef.current.x * 0.18, 0.1 + mouseTargetRef.current.y * -0.1, -3.6);
      camera.rotation.z = -camera.position.x * 0.025;

      // Move 3D Warehouse Ribs & Dust Particles cleanly through Z-space
      const tunnelOffset = (activeProgress * 8.7) % 1.45;
      tunnelRibs.forEach((rib, rIdx) => {
        rib.position.z = -2.8 + ((rIdx * 1.45 + tunnelOffset) % (RIB_COUNT * 1.45));
      });

      const posArr = particleGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < PARTICLE_COUNT; i += 1) {
        let pz = posArr[i * 3 + 2] + dt * 0.65;
        if (pz > 5.0) pz = -3.2;
        posArr[i * 3 + 2] = pz;
      }
      particleGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearInterval(loaderTimer);
      window.removeEventListener("resize", onResize);
      screenGeo.dispose();
      videoMaterial.dispose();
      ribGeo.dispose();
      ribMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      textures.forEach((t) => t?.dispose());
      renderer.dispose();
    };
  }, []);

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    mouseTargetRef.current = {
      x: ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2,
      y: ((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2,
    };
  };

  const resetMouseTilt = () => {
    mouseTargetRef.current = { x: 0, y: 0 };
  };

  const jumpToTarget = (selector: string) => {
    const target = document.querySelector(selector);
    if (target) target.scrollIntoView({ behavior: "smooth" });
  };

  const activeStage = STAGE_CAPTIONS[activeStageIdx] ?? STAGE_CAPTIONS[0];

  return (
    <section
      ref={trackRef}
      className="hero wv-hero"
      aria-labelledby={headingId}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetMouseTilt}
    >
      <div className="wv-sticky">
        <div className="wv-canvas-stage">
          <img
            src="/frames/frame-001.jpg"
            alt=""
            className={`wv-base-still${stageReady ? " is-hidden" : ""}`}
            aria-hidden="true"
          />
          <div ref={stageHostRef} className="wv-webgl-host" aria-hidden="true" />
          <div className="wv-bottom-scrim" aria-hidden="true" />
        </div>

        {/* Giant Condensed Brand Reveal on Wide Bay End Frames */}
        <motion.div
          className="wv-center-brand"
          style={{ opacity: watermarkOpacity, y: watermarkY }}
          aria-hidden="true"
        >
          <span>SUNIL INTERNATIONAL</span>
        </motion.div>

        <div className="wrap wv-overlay-bottom">
          <div className="wv-brand-block">
            <span className="wv-tag">SUNIL INTERNATIONAL · 3D FACILITY WALKTHROUGH</span>
            <h1 id={headingId} className="wv-title">
              {heading}
            </h1>
            <p className="wv-subtitle">{subheading}</p>
            <div className="wv-pill-row">
              <Link className="wv-pill wv-pill--primary" to={ctaUrl}>
                <span>{ctaText}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <button
                type="button"
                className="wv-pill wv-pill--ghost"
                onClick={() => jumpToTarget("#warehouse-3d")}
              >
                <MousePointerClick size={15} aria-hidden="true" />
                <span>Explore 3D Model</span>
              </button>
              <a className="wv-pill wv-pill--ghost" href="tel:+919884006552">
                <Phone size={14} aria-hidden="true" />
                <span>Call +91 98840 06552</span>
              </a>
            </div>
          </div>

          <div className="wv-right-hud">
            <div className="wv-stage-chip" key={activeStage.code}>
              <span className="wv-stage-code">{activeStage.code}</span>
              <div className="wv-stage-chip-text">
                <strong>{activeStage.label}</strong>
                <span>{activeStage.title}</span>
              </div>
              <span className="wv-frame-pill" aria-hidden="true">
                {String(frameDisplay).padStart(3, "0")}/{TOTAL_FRAMES}
              </span>
            </div>

            <div className="wv-hud-actions">
              <button
                type="button"
                className="wv-scroll-hint"
                onClick={() => setAutoPlay((p) => !p)}
                aria-label={autoPlay ? "Pause 3D auto-fly walkthrough" : "Play 3D auto-fly walkthrough"}
              >
                {autoPlay ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
                <span>{autoPlay ? "3D Auto-Fly" : "Paused"}</span>
              </button>
              <button
                type="button"
                className="wv-scroll-hint"
                onClick={() => jumpToTarget("#warehouse-collage")}
              >
                <span>Scroll walkthrough</span>
                <ArrowDown size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <motion.div
          className="wv-progress-rail"
          style={{ scaleX: progressBarScale }}
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
