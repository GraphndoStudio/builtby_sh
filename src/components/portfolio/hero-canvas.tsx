"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export function HeroCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobile = window.innerWidth < 768;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.z = isMobile ? 7.4 : 6.1;

    // Master sculptural rig
    const rig = new THREE.Group();
    rig.position.set(isMobile ? 0 : 0.35, isMobile ? 0.35 : 0.05, 0);
    scene.add(rig);

    // 1. Organic liquid-obsidian core (vertex-displaced icosahedron)
    const detail = isMobile ? 4 : 6;
    const coreGeo = new THREE.IcosahedronGeometry(isMobile ? 1.12 : 1.42, detail);
    const basePositions = new Float32Array(coreGeo.attributes.position.array);

    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b0b0c,
      metalness: 0.94,
      roughness: 0.22,
      clearcoat: 0.9,
      clearcoatRoughness: 0.14,
      reflectivity: 1,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rig.add(coreMesh);

    // 2. Razor-thin electric burnt-orange wireframe shell
    const wireGeo = new THREE.IcosahedronGeometry(isMobile ? 1.24 : 1.56, isMobile ? 2 : 3);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xff4d1c,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    rig.add(wireMesh);

    // 3. Translucent smoked-glass orbital shroud
    const shroudGeo = new THREE.TorusKnotGeometry(
      isMobile ? 1.38 : 1.72,
      isMobile ? 0.09 : 0.11,
      isMobile ? 96 : 160,
      16,
      2,
      3,
    );
    const shroudMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a1816,
      metalness: 0.8,
      roughness: 0.15,
      transparent: true,
      opacity: 0.36,
      clearcoat: 1,
    });
    const shroudMesh = new THREE.Mesh(shroudGeo, shroudMat);
    rig.add(shroudMesh);

    // 4. Dual architectural hairline rings + satellite node
    const ringOuterGeo = new THREE.TorusGeometry(isMobile ? 2.05 : 2.55, 0.006, 8, 128);
    const ringOuterMat = new THREE.MeshBasicMaterial({
      color: 0xf4f1ea,
      transparent: true,
      opacity: 0.2,
    });
    const ringOuter = new THREE.Mesh(ringOuterGeo, ringOuterMat);
    ringOuter.rotation.x = Math.PI * 0.42;
    ringOuter.rotation.y = Math.PI * 0.14;
    rig.add(ringOuter);

    const ringInnerGeo = new THREE.TorusGeometry(isMobile ? 1.65 : 2.08, 0.007, 8, 112);
    const ringInnerMat = new THREE.MeshBasicMaterial({
      color: 0xff4d1c,
      transparent: true,
      opacity: 0.42,
    });
    const ringInner = new THREE.Mesh(ringInnerGeo, ringInnerMat);
    ringInner.rotation.x = Math.PI * 0.58;
    ringInner.rotation.y = -Math.PI * 0.2;
    rig.add(ringInner);

    const nodeGeo = new THREE.SphereGeometry(0.045, 16, 16);
    const nodeMat = new THREE.MeshBasicMaterial({ color: 0xff4d1c });
    const satNode = new THREE.Mesh(nodeGeo, nodeMat);
    satNode.position.set(isMobile ? 1.65 : 2.08, 0, 0);
    ringInner.add(satNode);

    // 5. Dual-tone depth particle field (warm bone + burnt orange sparks)
    const countBone = isMobile ? 120 : 280;
    const posBone = new Float32Array(countBone * 3);
    for (let i = 0; i < countBone; i++) {
      posBone[i * 3] = (Math.random() - 0.5) * 16;
      posBone[i * 3 + 1] = (Math.random() - 0.5) * 11;
      posBone[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1.5;
    }
    const boneGeo = new THREE.BufferGeometry();
    boneGeo.setAttribute("position", new THREE.BufferAttribute(posBone, 3));
    const boneMat = new THREE.PointsMaterial({
      color: 0xf4f1ea,
      size: 0.02,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    const boneParticles = new THREE.Points(boneGeo, boneMat);
    scene.add(boneParticles);

    const countAccent = isMobile ? 35 : 85;
    const posAccent = new Float32Array(countAccent * 3);
    for (let i = 0; i < countAccent; i++) {
      posAccent[i * 3] = (Math.random() - 0.5) * 13;
      posAccent[i * 3 + 1] = (Math.random() - 0.5) * 9;
      posAccent[i * 3 + 2] = (Math.random() - 0.5) * 6 - 0.5;
    }
    const accentGeo = new THREE.BufferGeometry();
    accentGeo.setAttribute("position", new THREE.BufferAttribute(posAccent, 3));
    const accentMat = new THREE.PointsMaterial({
      color: 0xff4d1c,
      size: 0.028,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    const accentParticles = new THREE.Points(accentGeo, accentMat);
    scene.add(accentParticles);

    // Cinematic studio lighting rig
    const ambient = new THREE.AmbientLight(0xf4f1ea, 0.34);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xf4f1ea, 2.8);
    keyLight.position.set(5, 6, 5);
    scene.add(keyLight);

    // Mouse-following electric burnt-orange rim light
    const rimLight = new THREE.PointLight(0xff4d1c, 22, 18);
    rimLight.position.set(-3.2, -1.8, 3.6);
    scene.add(rimLight);

    const backLight = new THREE.PointLight(0xffffff, 8, 16);
    backLight.position.set(3.2, -3.4, -2.5);
    scene.add(backLight);

    const topSpot = new THREE.PointLight(0xff7748, 10, 14);
    topSpot.position.set(0, 4.2, 1.5);
    scene.add(topSpot);

    // Interaction state
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    let scrollTarget = 0;
    let scrollCurrent = 0;

    const onPointerMove = (e: MouseEvent) => {
      pointerTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerTarget.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const onScroll = () => {
      const h = window.innerHeight || 900;
      scrollTarget = Math.min(1.5, Math.max(0, window.scrollY / h));
    };
    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const mobile = w < 768;
      camera.aspect = w / h;
      camera.position.z = mobile ? 7.4 : 6.1;
      rig.position.x = mobile ? 0 : 0.35;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("mousemove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    onScroll();

    const clock = new THREE.Clock();
    let rafId = 0;

    const posAttr = coreGeo.attributes.position as THREE.BufferAttribute;

    const animate = () => {
      const t = clock.getElapsedTime();

      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.05;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.05;
      scrollCurrent += (scrollTarget - scrollCurrent) * 0.08;

      // Subtle organic breathing morph on the metallic core
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const bx = basePositions[i];
        const by = basePositions[i + 1];
        const bz = basePositions[i + 2];
        const n =
          Math.sin(bx * 1.9 + t * 0.72) *
          Math.cos(by * 1.7 + t * 0.62) *
          Math.sin(bz * 1.8 + t * 0.54);
        const disp = 1 + n * 0.14;
        arr[i] = bx * disp;
        arr[i + 1] = by * disp;
        arr[i + 2] = bz * disp;
      }
      posAttr.needsUpdate = true;
      coreGeo.computeVertexNormals();

      // Dynamic mouse + scroll choreography
      rig.rotation.y = t * 0.14 + pointerCurrent.x * 0.6 + scrollCurrent * 1.1;
      rig.rotation.x = Math.sin(t * 0.2) * 0.12 + pointerCurrent.y * 0.38 - scrollCurrent * 0.45;
      rig.position.y = (isMobile ? 0.35 : 0.05) + scrollCurrent * 0.85;
      const scale = Math.max(0.62, 1 - scrollCurrent * 0.28);
      rig.scale.setScalar(scale);

      wireMesh.rotation.y = -t * 0.18;
      wireMesh.rotation.z = t * 0.09;

      shroudMesh.rotation.x = t * 0.11;
      shroudMesh.rotation.y = -t * 0.15;

      ringOuter.rotation.z = t * 0.09 + scrollCurrent * 0.6;
      ringInner.rotation.z = -t * 0.22;

      // Dynamic sweeping orange rim light
      rimLight.position.x = -2.8 + pointerCurrent.x * 4.2;
      rimLight.position.y = -1.2 - pointerCurrent.y * 3.0;

      // Subtle camera parallax
      camera.position.x = pointerCurrent.x * 0.35;
      camera.position.y = -pointerCurrent.y * 0.22;
      camera.lookAt(0, scrollCurrent * 0.3, 0);

      boneParticles.rotation.y = t * 0.015 + pointerCurrent.x * 0.08;
      accentParticles.rotation.y = -t * 0.025 + pointerCurrent.y * 0.06;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      coreGeo.dispose();
      coreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      shroudGeo.dispose();
      shroudMat.dispose();
      ringOuterGeo.dispose();
      ringOuterMat.dispose();
      ringInnerGeo.dispose();
      ringInnerMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      boneGeo.dispose();
      boneMat.dispose();
      accentGeo.dispose();
      accentMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-[1] opacity-60 md:opacity-95"
      aria-hidden="true"
    />
  );
}
