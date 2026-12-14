import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface ThreeElixirShowcaseProps {
  variant?: 'card' | 'interactive';
  activeIngredientId?: string | null;
  targetRotation?: { x: number; y: number } | null;
  className?: string;
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Generates high-resolution albedo + roughness CanvasTextures
 * for the SAYORI Pure Skin Facial Elixir matte olive squeeze tube.
 */
function createTubeTextures(maxAnisotropy: number) {
  const width = 1024;
  const height = 1024;

  // Color / Albedo canvas
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d')!;

  // Base botanical olive-green gradient with subtle organic grain
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#364122');
  bgGrad.addColorStop(0.5, '#2A331A');
  bgGrad.addColorStop(1, '#212914');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle botanical micro-texture speckles
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const alpha = Math.random() * 0.035;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,250,240,${alpha})` : `rgba(10,14,5,${alpha})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Roughness canvas (matte body ~0.65, satin printed gold ink ~0.25)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = 'rgb(168, 168, 168)'; // ~0.66 roughness
  rCtx.fillRect(0, 0, width, height);

  // Label typography drawn onto front UV band (u around 0.25..0.75, centered at 0.5)
  const cx = width * 0.5;

  const drawLabel = (targetCtx: CanvasRenderingContext2D, color: string, lineColor: string) => {
    targetCtx.save();
    targetCtx.textAlign = 'center';
    targetCtx.fillStyle = color;

    // SAYORI wordmark
    targetCtx.font = '500 84px "Cormorant Garamond", Georgia, serif';
    targetCtx.fillText('SAYORI', cx, height * 0.34);

    // Subtle botanical flourish under R/I
    targetCtx.strokeStyle = color;
    targetCtx.lineWidth = 3;
    targetCtx.beginPath();
    targetCtx.moveTo(cx + 52, height * 0.352);
    targetCtx.quadraticCurveTo(cx + 88, height * 0.366, cx + 124, height * 0.348);
    targetCtx.stroke();

    // PURE SKIN
    targetCtx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    targetCtx.fillText('P U R E   S K I N', cx, height * 0.455);

    // FACIAL ELIXIR
    targetCtx.font = '500 24px "Plus Jakarta Sans", sans-serif';
    targetCtx.fillText('F A C I A L   E L I X I R', cx, height * 0.502);

    // Delicate hairline divider
    targetCtx.strokeStyle = lineColor;
    targetCtx.lineWidth = 1.6;
    targetCtx.beginPath();
    targetCtx.moveTo(cx - 115, height * 0.545);
    targetCtx.lineTo(cx + 115, height * 0.545);
    targetCtx.stroke();

    // BALANCE • RENEW • GLOW
    targetCtx.font = '500 17px "Plus Jakarta Sans", sans-serif';
    targetCtx.fillText('BALANCE  ·  RENEW  ·  GLOW', cx, height * 0.585);

    // Volume at lower front
    targetCtx.font = '500 21px "Plus Jakarta Sans", sans-serif';
    targetCtx.fillText('30 ml / 1.01 fl. oz.', cx, height * 0.72);

    targetCtx.restore();
  };

  drawLabel(ctx, '#ECE4D3', 'rgba(236, 228, 211, 0.55)');
  drawLabel(rCtx, 'rgb(64, 64, 64)', 'rgb(90, 90, 90)');

  const colorTexture = new THREE.CanvasTexture(colorCanvas);
  colorTexture.colorSpace = THREE.SRGBColorSpace;
  colorTexture.anisotropy = maxAnisotropy;
  colorTexture.needsUpdate = true;

  const roughnessTexture = new THREE.CanvasTexture(roughCanvas);
  roughnessTexture.colorSpace = THREE.NoColorSpace;
  roughnessTexture.anisotropy = maxAnisotropy;
  roughnessTexture.needsUpdate = true;

  return { colorTexture, roughnessTexture };
}

/**
 * Builds a realistic cosmetic squeeze tube body:
 * circular shoulder at y = -0.92 lofting smoothly into a flattened wide crimped seam at y = +1.08.
 */
function createSqueezeTubeGeometry(): THREE.BufferGeometry {
  const radialSegs = 64;
  const heightSegs = 44;
  const height = 2.0;
  const yMin = -0.92;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= heightSegs; iy++) {
    const v = iy / heightSegs; // 0 bottom -> 1 top
    const y = yMin + v * height;

    // Smooth ease curve from round shoulder to flat crimp
    const crimpBlend = Math.pow(Math.min(v / 0.92, 1), 1.45);
    const rx = THREE.MathUtils.lerp(0.39, 0.68, crimpBlend);
    let rz = THREE.MathUtils.lerp(0.39, 0.036, crimpBlend);

    // Slight gentle organic belly swell near middle
    const belly = Math.sin(v * Math.PI) * 0.045;
    rz += belly * (1 - crimpBlend * 0.6);

    for (let ix = 0; ix <= radialSegs; ix++) {
      const u = ix / radialSegs;
      // Center front (+Z) at u = 0.5 so label sits seamlessly on the front face
      const theta = (u - 0.5) * Math.PI * 2;
      const x = Math.sin(theta) * rx;
      const z = Math.cos(theta) * rz;

      positions.push(x, y, z);
      // With CanvasTexture flipY = true, v = 1 maps to top of canvas (SAYORI)
      uvs.push(u, v);
    }
  }

  const rowStride = radialSegs + 1;
  for (let iy = 0; iy < heightSegs; iy++) {
    for (let ix = 0; ix < radialSegs; ix++) {
      const a = iy * rowStride + ix;
      const b = a + 1;
      const c = (iy + 1) * rowStride + ix;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export const ThreeElixirShowcase: React.FC<ThreeElixirShowcaseProps> = ({
  variant = 'interactive',
  activeIngredientId = null,
  targetRotation = null,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const interactionRef = useRef({
    pointerX: 0,
    pointerY: 0,
    dragOffsetX: 0,
    dragOffsetY: 0,
    isPointerDown: false,
    lastX: 0,
    lastY: 0,
    targetRotX: variant === 'interactive' ? 0.06 : 0.04,
    targetRotY: variant === 'interactive' ? -0.18 : 0.0,
    hasFocusTarget: false,
    isVisible: true,
  });

  // Respond smoothly when user selects an ingredient node
  useEffect(() => {
    if (targetRotation) {
      interactionRef.current.targetRotX = targetRotation.x;
      interactionRef.current.targetRotY = targetRotation.y;
      interactionRef.current.dragOffsetX = 0;
      interactionRef.current.dragOffsetY = 0;
      interactionRef.current.hasFocusTarget = true;
    } else {
      interactionRef.current.targetRotX = variant === 'interactive' ? 0.06 : 0.04;
      interactionRef.current.targetRotY = variant === 'interactive' ? -0.18 : 0.0;
      interactionRef.current.hasFocusTarget = false;
    }
  }, [targetRotation, activeIngredientId, variant]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 420;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.05, variant === 'interactive' ? 6.1 : 5.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Studio Environment Reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Warm/Cool 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xf3f5f8, 0x3b2f21, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.25);
    keyLight.position.set(3.5, 4.5, 4.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf6e6c5, 1.5);
    rimLight.position.set(-3.8, 2.4, -3.0);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xdce6df, 0.75);
    fillLight.position.set(-2.5, -1.5, 3.0);
    scene.add(fillLight);

    // Master Group
    const heroGroup = new THREE.Group();
    if (variant === 'interactive') {
      heroGroup.rotation.z = 0.24; // Signature botanical tilt matching reference image
    }
    scene.add(heroGroup);

    const bottleGroup = new THREE.Group();
    heroGroup.add(bottleGroup);

    // 1. Procedural Tube Body + Label Textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    let { colorTexture, roughnessTexture } = createTubeTextures(maxAniso);

    const tubeGeometry = createSqueezeTubeGeometry();
    const tubeMaterial = new THREE.MeshStandardMaterial({
      map: colorTexture,
      roughnessMap: roughnessTexture,
      roughness: 1.0,
      metalness: 0.08,
      envMapIntensity: 0.9,
    });

    // Ensure luxury serif font is painted onto 3D label once Google Fonts settle
    let fontRefreshCancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (fontRefreshCancelled || disposed) return;
        const refreshed = createTubeTextures(maxAniso);
        colorTexture.dispose();
        roughnessTexture.dispose();
        colorTexture = refreshed.colorTexture;
        roughnessTexture = refreshed.roughnessTexture;
        tubeMaterial.map = colorTexture;
        tubeMaterial.roughnessMap = roughnessTexture;
        tubeMaterial.needsUpdate = true;
      });
    }
    const tubeMesh = new THREE.Mesh(tubeGeometry, tubeMaterial);
    tubeMesh.castShadow = !isSoftwareGl;
    tubeMesh.receiveShadow = !isSoftwareGl;
    bottleGroup.add(tubeMesh);

    // 2. Top Crimped Seal Flange + Micro-Ribs
    const sealGeo = new THREE.BoxGeometry(1.37, 0.09, 0.068);
    const sealMat = new THREE.MeshStandardMaterial({
      color: 0x262f17,
      roughness: 0.62,
      metalness: 0.1,
    });
    const sealMesh = new THREE.Mesh(sealGeo, sealMat);
    sealMesh.position.set(0, 1.11, 0);
    bottleGroup.add(sealMesh);

    // Vertical crimped grooves via InstancedMesh
    const ribCount = 34;
    const ribGeo = new THREE.BoxGeometry(0.015, 0.08, 0.078);
    const ribMat = new THREE.MeshStandardMaterial({
      color: 0x1e2512,
      roughness: 0.55,
      metalness: 0.12,
    });
    const ribsInstanced = new THREE.InstancedMesh(ribGeo, ribMat, ribCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < ribCount; i++) {
      const t = i / (ribCount - 1) - 0.5;
      dummy.position.set(t * 1.28, 1.11, 0);
      dummy.updateMatrix();
      ribsInstanced.setMatrixAt(i, dummy.matrix);
    }
    ribsInstanced.computeBoundingSphere();
    bottleGroup.add(ribsInstanced);

    // 3. Tapered Shoulder Collar (LatheGeometry)
    const shoulderPoints = [
      new THREE.Vector2(0.32, -1.03),
      new THREE.Vector2(0.38, -0.97),
      new THREE.Vector2(0.395, -0.91),
    ];
    const shoulderGeo = new THREE.LatheGeometry(shoulderPoints, 48);
    const shoulderMesh = new THREE.Mesh(shoulderGeo, sealMat);
    bottleGroup.add(shoulderMesh);

    // 4. Brushed Champagne-Gold Accent Ring
    const goldRingGeo = new THREE.CylinderGeometry(0.335, 0.335, 0.045, 48);
    const goldRingMat = new THREE.MeshPhysicalMaterial({
      color: 0xdcc79c,
      metalness: 0.94,
      roughness: 0.2,
      clearcoat: 0.5,
      envMapIntensity: 1.4,
    });
    const goldRingMesh = new THREE.Mesh(goldRingGeo, goldRingMat);
    goldRingMesh.position.set(0, -1.03, 0);
    bottleGroup.add(goldRingMesh);

    // 5. Fluted Matte Dark Olive/Obsidian Cap (LatheGeometry)
    const capPoints = [
      new THREE.Vector2(0.0, -1.44),
      new THREE.Vector2(0.31, -1.44),
      new THREE.Vector2(0.33, -1.41),
      new THREE.Vector2(0.34, -1.05),
      new THREE.Vector2(0.32, -1.05),
    ];
    const capGeo = new THREE.LatheGeometry(capPoints, 48);
    const capMat = new THREE.MeshStandardMaterial({
      color: 0x1b2111,
      roughness: 0.38,
      metalness: 0.16,
      envMapIntensity: 1.1,
    });
    const capMesh = new THREE.Mesh(capGeo, capMat);
    capMesh.castShadow = !isSoftwareGl;
    bottleGroup.add(capMesh);

    // 6. Botanical Dew / Water Droplets on and around the tube
    const dropletGeo = new THREE.SphereGeometry(1, 20, 20);
    const dropletMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f7f2,
      roughness: 0.05,
      metalness: 0.0,
      transmission: isSoftwareGl ? 0 : 0.9,
      transparent: true,
      opacity: isSoftwareGl ? 0.55 : 1.0,
      ior: 1.33,
      thickness: 0.28,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.6,
    });

    interface DropletMeta {
      mesh: THREE.Mesh;
      basePos: THREE.Vector3;
      phase: number;
      speed: number;
      isFloating: boolean;
    }

    const droplets: DropletMeta[] = [];
    const dropletSpecs =
      variant === 'interactive'
        ? [
            // Surface clinging droplets
            { pos: [-0.36, 0.72, 0.16], scale: [0.032, 0.04, 0.022], float: false },
            { pos: [0.41, 0.58, 0.14], scale: [0.024, 0.028, 0.018], float: false },
            { pos: [0.29, 0.85, 0.11], scale: [0.018, 0.022, 0.014], float: false },
            { pos: [-0.31, -0.38, 0.34], scale: [0.028, 0.036, 0.02], float: false },
            { pos: [0.35, -0.52, 0.28], scale: [0.022, 0.026, 0.016], float: false },
            { pos: [-0.46, 0.28, 0.21], scale: [0.02, 0.024, 0.015], float: false },
            // Floating botanical dew spheres in orbital halo
            { pos: [-0.95, 0.65, 0.22], scale: [0.075, 0.075, 0.075], float: true },
            { pos: [-0.82, 0.98, -0.15], scale: [0.045, 0.045, 0.045], float: true },
            { pos: [0.92, 0.55, 0.18], scale: [0.068, 0.068, 0.068], float: true },
            { pos: [1.05, 0.12, -0.1], scale: [0.042, 0.042, 0.042], float: true },
            { pos: [-0.88, -0.62, 0.28], scale: [0.08, 0.08, 0.08], float: true },
            { pos: [-0.62, -0.95, 0.12], scale: [0.038, 0.038, 0.038], float: true },
            { pos: [0.85, -0.72, 0.26], scale: [0.062, 0.062, 0.062], float: true },
            { pos: [0.64, -1.08, -0.1], scale: [0.04, 0.04, 0.04], float: true },
          ]
        : [
            { pos: [-0.34, 0.7, 0.16], scale: [0.026, 0.032, 0.018], float: false },
            { pos: [0.36, 0.48, 0.17], scale: [0.02, 0.024, 0.015], float: false },
            { pos: [-0.58, 0.55, 0.1], scale: [0.045, 0.045, 0.045], float: true },
            { pos: [0.58, -0.45, 0.15], scale: [0.05, 0.05, 0.05], float: true },
          ];

    dropletSpecs.forEach((spec, idx) => {
      const m = new THREE.Mesh(dropletGeo, dropletMat);
      m.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      m.scale.set(spec.scale[0], spec.scale[1], spec.scale[2]);
      if (spec.float) {
        heroGroup.add(m);
      } else {
        bottleGroup.add(m);
      }
      droplets.push({
        mesh: m,
        basePos: new THREE.Vector3(spec.pos[0], spec.pos[1], spec.pos[2]),
        phase: idx * 0.9,
        speed: 0.7 + (idx % 4) * 0.22,
        isFloating: spec.float,
      });
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // IntersectionObserver so offscreen 3D canvas rests smoothly
    const io = new IntersectionObserver(
      (entries) => {
        interactionRef.current.isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    // ResizeObserver for crisp responsiveness
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 1);
      const h = Math.max(entry.contentRect.height, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    // Animation loop with Software WebGL pacing + zero GC
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) return;
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (interactionRef.current.isVisible) {
        const state = interactionRef.current;

        // Gentle organic float
        heroGroup.position.y = Math.sin(elapsed * 1.15) * 0.055;

        // Target rotation combines preset + pointer parallax + drag offset
        const desiredRotX =
          state.targetRotX + state.pointerY * 0.14 + state.dragOffsetX;
        const desiredRotY =
          state.targetRotY +
          state.pointerX * 0.24 +
          state.dragOffsetY +
          (state.hasFocusTarget ? 0 : Math.sin(elapsed * 0.55) * 0.14);

        bottleGroup.rotation.x = THREE.MathUtils.damp(
          bottleGroup.rotation.x,
          desiredRotX,
          5.5,
          delta
        );
        bottleGroup.rotation.y = THREE.MathUtils.damp(
          bottleGroup.rotation.y,
          desiredRotY,
          5.5,
          delta
        );

        // Animate floating water droplets
        for (let i = 0; i < droplets.length; i++) {
          const d = droplets[i];
          if (d.isFloating) {
            d.mesh.position.y =
              d.basePos.y + Math.sin(elapsed * d.speed + d.phase) * 0.07;
            d.mesh.position.x =
              d.basePos.x + Math.cos(elapsed * d.speed * 0.7 + d.phase) * 0.03;
          }
        }

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    // Initial render + start loop
    renderer.render(scene, camera);
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      fontRefreshCancelled = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      io.disconnect();
      ro.disconnect();

      tubeGeometry.dispose();
      tubeMaterial.dispose();
      colorTexture.dispose();
      roughnessTexture.dispose();
      sealGeo.dispose();
      sealMat.dispose();
      ribGeo.dispose();
      ribMat.dispose();
      shoulderGeo.dispose();
      goldRingGeo.dispose();
      goldRingMat.dispose();
      capGeo.dispose();
      capMat.dispose();
      dropletGeo.dispose();
      dropletMat.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [variant]);

  // Pointer interactions (parallax hover + drag-to-orbit)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (variant !== 'interactive') return;
    interactionRef.current.isPointerDown = true;
    interactionRef.current.lastX = e.clientX;
    interactionRef.current.lastY = e.clientY;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    interactionRef.current.pointerX = nx;
    interactionRef.current.pointerY = ny;

    if (interactionRef.current.isPointerDown) {
      const dx = e.clientX - interactionRef.current.lastX;
      const dy = e.clientY - interactionRef.current.lastY;
      interactionRef.current.dragOffsetY += dx * 0.009;
      interactionRef.current.dragOffsetX = THREE.MathUtils.clamp(
        interactionRef.current.dragOffsetX + dy * 0.005,
        -0.55,
        0.55
      );
      interactionRef.current.lastX = e.clientX;
      interactionRef.current.lastY = e.clientY;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    interactionRef.current.isPointerDown = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handlePointerLeave = () => {
    interactionRef.current.pointerX = 0;
    interactionRef.current.pointerY = 0;
    interactionRef.current.isPointerDown = false;
    setIsDragging(false);
  };

  return (
    <div
      ref={mountRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      aria-label="Interactive 3D SAYORI Pure Skin Facial Elixir model"
      className={`relative select-none ${
        variant === 'interactive'
          ? isDragging
            ? 'cursor-grabbing'
            : 'cursor-grab'
          : ''
      } ${className}`}
      style={{ touchAction: variant === 'interactive' ? 'pan-y' : 'auto' }}
    />
  );
};
