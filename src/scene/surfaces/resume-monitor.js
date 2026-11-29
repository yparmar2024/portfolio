import * as THREE from 'three';
import { frameSurface } from './inspection-frame.js';

// Attach the page to the laptop display so edits to its pose also move the target.
export function createResumeMonitor(root, renderer) {
  const display = root.getObjectByName('Laptop_display');
  display.geometry.computeBoundingBox();
  const bounds = display.geometry.boundingBox;
  const size = bounds.getSize(new THREE.Vector3());
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(size.z, size.y),
    new THREE.MeshBasicMaterial({ color: '#575b61', toneMapped: false }),
  );
  bounds.getCenter(screen.position);
  // Clear the modeled code strokes just in front of the glass.
  screen.position.x = bounds.min.x - 0.004;
  screen.rotation.y = -Math.PI / 2;
  screen.userData.interaction = 'résumé';
  display.add(screen);
  screen.updateWorldMatrix(true, false);
  // The source PDF is a portrait US Letter page. Fit it inside the glass.
  const pageHeight = Math.min(size.y, size.z * (11 / 8.5));
  const pageWidth = pageHeight * (8.5 / 11);
  const texture = new THREE.TextureLoader().load('/resume/page.png');
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const page = new THREE.Mesh(
    new THREE.PlaneGeometry(pageWidth, pageHeight),
    new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }),
  );
  page.position.z = 0.0002;
  screen.add(page);
  const corners = [];
  for (const x of [-pageWidth / 2, pageWidth / 2])
    for (const y of [-pageHeight / 2, pageHeight / 2])
      corners.push(page.localToWorld(new THREE.Vector3(x, y, 0)));
  const point = screen.getWorldPosition(new THREE.Vector3());
  const direction = screen.getWorldDirection(new THREE.Vector3());
  // Read from just above the desk; the tilted glass faces down toward the mouse.
  direction.y = 0.12;
  direction.normalize();
  const frame = (aspect) => frameSurface(corners, direction, aspect);

  return { name: 'Résumé', point, frame };
}
