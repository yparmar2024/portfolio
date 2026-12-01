import * as THREE from 'three';
import { frameSurface } from './inspection-frame.js';

// US Letter dimensions in the Blender room’s meters.
const sheetWidth = 0.2159;
const sheetHeight = 0.2794;

export function createResumeSheet(root, renderer) {
  const texture = new THREE.TextureLoader().load('/resume/page.png');
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const page = new THREE.Mesh(
    new THREE.PlaneGeometry(sheetWidth, sheetHeight),
    new THREE.MeshStandardMaterial({
      map: texture,
      color: '#f7f2e8',
      roughness: 0.95,
      emissive: '#ffffff',
      emissiveMap: texture,
      emissiveIntensity: 0.14,
    }),
  );
  // The front of the recessed panel is 50 mm from the wall in the room model.
  // A submillimeter offset keeps the sheet on the wood without depth flicker.
  page.position.set(0, 1.6, -0.0505);
  page.receiveShadow = true;
  page.rotation.y = Math.PI;
  page.userData.interaction = 'résumé';
  root.add(page);
  const tapeGeometry = new THREE.PlaneGeometry(0.036, 0.012);
  const tapeMaterial = new THREE.MeshStandardMaterial({
    color: '#d6bf90',
    roughness: 0.82,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const strip = new THREE.Mesh(tapeGeometry, tapeMaterial);
      strip.position.set(
        side * (sheetWidth / 2 - 0.004),
        end * (sheetHeight / 2 - 0.004),
        0.0005,
      );
      strip.rotation.z = -side * end * 0.74;
      strip.receiveShadow = true;
      page.add(strip);
    }
  }
  const corners = [];
  for (const x of [-sheetWidth / 2, sheetWidth / 2])
    for (const y of [-sheetHeight / 2, sheetHeight / 2])
      corners.push(page.localToWorld(new THREE.Vector3(x, y, 0)));
  const point = page.localToWorld(new THREE.Vector3(0, sheetHeight / 2, 0));
  const direction = page.getWorldDirection(new THREE.Vector3());
  const frame = (aspect) =>
    frameSurface(corners, direction, aspect, { width: 0.94, height: 0.89 });

  return { name: 'Résumé', point, frame };
}
