"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export function HeroCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Respect reduced motion and disable WebGL on narrow low-power screens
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
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.z = isMobile ? 7.2 : 5.8;

    // Sculptural group
    const group = new THREE.Group();
    group.position.x = isMobile ? 0 : 1.15;
    group.position.y = isMobile ? 0.2 : 0.05;
    scene.add(group);

    // Core dark obsidian twisted torus knot
    const knotGeo = new THREE.TorusKnotGeometry(
      isMobile ? 1.05 : 1.28,
      isMobile ? 0.28 : 0.34,
      isMobile ? 120 : 180,
      isMobile ? 20 : 28,
      2,
      3,
    );
    const knotMat = new THREE.MeshStandardMaterial({
      color: 0x111110,
      roughness: 0.28,
      metalness: 0.86,
      wireframe: false,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    group.add(knotMesh);

    // Razor-thin vermilion editorial wireframe cage around sculpture
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xff4d1c,
      wireframe: true,
      transparent: true,
      opacity: 0.11,
    });
    const wireMesh = new THREE.Mesh(knotGeo, wireMat);
    wireMesh.scale.setScalar(1.015);
    group.add(wireMesh);

    // Subtle floating architectural orbital ring
    const ringGeo = new THREE.TorusGeometry(isMobile ? 1.85 : 2.25, 0.006, 8, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf4f1ea,
      transparent: true,
      opacity: 0.18,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI * 0.38;
    ringMesh.rotation.y = Math.PI * 0.12;
    group.add(ringMesh);

    // Sparse ambient dust particles
    const particleCount = isMobile ? 140 : 320;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xf4f1ea,
      size: 0.018,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Dramatic studio lighting
    const ambient = new THREE.AmbientLight(0xf4f1ea, 0.38);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xf4f1ea, 2.2);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xff4d1c, 9, 16);
    rimLight.position.set(-3.2, -2.1, 3.2);
    scene.add(rimLight);

    const backLight = new THREE.PointLight(0xffffff, 4, 14);
    backLight.position.set(2.5, -3.5, -2.5);
    scene.add(backLight);

    // Pointer tracking
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    const onPointerMove = (e: MouseEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onPointerMove, { passive: true });

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.position.z = w < 768 ? 7.2 : 5.8;
      group.position.x = w < 768 ? 0 : 1.15;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      const elapsed = clock.getElapsedTime();

      current.x += (target.x - current.x) * 0.045;
      current.y += (target.y - current.y) * 0.045;

      group.rotation.y = elapsed * 0.16 + current.x * 0.55;
      group.rotation.x = Math.sin(elapsed * 0.22) * 0.18 + current.y * 0.4;
      ringMesh.rotation.z = elapsed * 0.08;
      particles.rotation.y = elapsed * 0.015 + current.x * 0.08;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onPointerMove);
      window.removeEventListener("resize", onResize);
      knotGeo.dispose();
      knotMat.dispose();
      wireMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-0 opacity-90"
      aria-hidden="true"
    />
  );
}
