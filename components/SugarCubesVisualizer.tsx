import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { X, Cuboid } from 'lucide-react';

interface SugarCubesVisualizerProps {
  totalSugarGrams: number;
  onClose: () => void;
}

const SugarCubesVisualizer: React.FC<SugarCubesVisualizerProps> = ({ totalSugarGrams, onClose }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [cubesCount, setCubesCount] = useState(0);

  useEffect(() => {
    if (!containerRef.current) return;

    // --- Configuration ---
    const CUBE_SIZE = 1; // Visual size
    const GRAMS_PER_CUBE = 4;
    const TOTAL_CUBES = Math.ceil(totalSugarGrams / GRAMS_PER_CUBE);
    
    // --- Scene Setup ---
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xf0f9ff, 0.01); // 霧を少し薄くして白さを強調

    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 10, 15);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // トーンマッピング調整で白飛びを綺麗に見せる
    renderer.toneMapping = THREE.ACESFilmicToneMapping; 
    renderer.toneMappingExposure = 1.2; 
    containerRef.current.appendChild(renderer.domElement);

    // --- Lighting (Enhanced for Whiteness) ---
    // 全体的に非常に明るくする
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.8);
    scene.add(ambientLight);

    // メインライト
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(5, 10, 5);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    scene.add(dirLight);

    // 影を消すためのフィルライト（反対側から照射）
    const fillLight = new THREE.DirectionalLight(0xeefaff, 1.2);
    fillLight.position.set(-5, 5, -5);
    scene.add(fillLight);

    // --- Physics World ---
    const world = new CANNON.World();
    world.gravity.set(0, -20, 0); 
    world.broadphase = new CANNON.NaiveBroadphase();
    (world.solver as any).iterations = 10;

    // Materials
    const groundMat = new CANNON.Material();
    const cubeMat = new CANNON.Material();
    const contactMat = new CANNON.ContactMaterial(groundMat, cubeMat, {
      friction: 0.5,
      restitution: 0.1, 
    });
    const cubeContactMat = new CANNON.ContactMaterial(cubeMat, cubeMat, {
        friction: 0.5,
        restitution: 0.1
    })
    world.addContactMaterial(contactMat);
    world.addContactMaterial(cubeContactMat);

    // --- Objects ---
    
    // Floor
    const floorGeo = new THREE.PlaneGeometry(100, 100);
    const floorMeshMat = new THREE.ShadowMaterial({ opacity: 0.1 }); // 影を薄くして清潔感を出す
    const floorMesh = new THREE.Mesh(floorGeo, floorMeshMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const floorBody = new CANNON.Body({
      mass: 0, // Static
      shape: new CANNON.Plane(),
      material: groundMat,
    });
    floorBody.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
    world.addBody(floorBody);

    // Sugar Cube Template
    const boxGeo = new THREE.BoxGeometry(CUBE_SIZE, CUBE_SIZE, CUBE_SIZE);
    // Modified material for maximum whiteness
    const boxMat = new THREE.MeshStandardMaterial({ 
      color: 0xffffff, 
      roughness: 0.4, // 少しツヤを出して光を反射させる
      metalness: 0.1,
      emissive: 0x666666, // 自己発光させて影を白く飛ばす
      emissiveIntensity: 0.6
    });

    const meshes: THREE.Mesh[] = [];
    const bodies: CANNON.Body[] = [];

    const addCube = () => {
        // Random position high up
        const x = (Math.random() - 0.5) * 4;
        const z = (Math.random() - 0.5) * 4;
        const y = 10 + Math.random() * 5;

        // Three.js Mesh
        const mesh = new THREE.Mesh(boxGeo, boxMat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.position.set(x, y, z);
        // Random rotation
        mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        scene.add(mesh);
        meshes.push(mesh);

        // Cannon Body
        const shape = new CANNON.Box(new CANNON.Vec3(CUBE_SIZE / 2, CUBE_SIZE / 2, CUBE_SIZE / 2));
        const body = new CANNON.Body({
            mass: 1,
            shape: shape,
            material: cubeMat
        });
        body.position.set(x, y, z);
        body.quaternion.set(mesh.quaternion.x, mesh.quaternion.y, mesh.quaternion.z, mesh.quaternion.w);
        world.addBody(body);
        bodies.push(body);
    };

    // --- Loop ---
    let frameId: number;
    let cubesAdded = 0;
    
    // Spawning interval
    const spawnInterval = setInterval(() => {
        if (cubesAdded < TOTAL_CUBES) {
            addCube();
            cubesAdded++;
            setCubesCount(cubesAdded);
        } else {
            clearInterval(spawnInterval);
        }
    }, 100); // 1 cube every 100ms

    const animate = () => {
      frameId = requestAnimationFrame(animate);

      // Step physics
      world.step(1 / 60);

      // Sync meshes
      for (let i = 0; i < meshes.length; i++) {
        meshes[i].position.copy(bodies[i].position as any);
        meshes[i].quaternion.copy(bodies[i].quaternion as any);
      }

      renderer.render(scene, camera);
    };

    animate();

    // --- Resize Handler ---
    const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // --- Cleanup ---
    return () => {
      cancelAnimationFrame(frameId);
      clearInterval(spawnInterval);
      window.removeEventListener('resize', handleResize);
      if (containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
      
      // Dipose resources
      boxGeo.dispose();
      boxMat.dispose();
      floorGeo.dispose();
      floorMeshMat.dispose();
      renderer.dispose();
    };
  }, [totalSugarGrams]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex flex-col">
      {/* 3D Container */}
      <div ref={containerRef} className="absolute inset-0 z-0" />

      {/* UI Overlay */}
      <div className="relative z-10 w-full p-6 flex items-start justify-between pointer-events-none">
         <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl text-white shadow-xl">
            <h2 className="text-xl font-bold flex items-center gap-2 mb-1">
                <Cuboid className="w-6 h-6 text-pink-400" />
                Sugar Rain
            </h2>
            <p className="text-sm text-slate-300">
                1 Cube = 4g Sugar
            </p>
            <div className="mt-2 text-3xl font-black">
                {cubesCount} <span className="text-lg font-medium text-slate-400">cubes</span>
            </div>
            <div className="text-xs text-pink-300 font-bold mt-1">
                ~{cubesCount * 4}g total
            </div>
         </div>

         <button 
            onClick={onClose}
            className="pointer-events-auto bg-white/20 hover:bg-white/30 text-white p-3 rounded-full backdrop-blur-md transition-all active:scale-95"
         >
            <X size={24} />
         </button>
      </div>
      
      <div className="mt-auto relative z-10 w-full p-6 text-center pointer-events-none">
        <p className="text-white/50 text-sm font-medium animate-pulse">
            Visualizing your daily intake...
        </p>
      </div>
    </div>
  );
};

export default SugarCubesVisualizer;