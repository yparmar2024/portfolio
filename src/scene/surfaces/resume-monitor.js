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
    new THREE.MeshBasicMaterial({ toneMapped: false }),
  );
  bounds.getCenter(screen.position);
  // Clear the modeled code strokes just in front of the glass.
  screen.position.x = bounds.min.x - 0.004;
  screen.rotation.y = -Math.PI / 2;
  screen.userData.interaction = 'résumé';
  display.add(screen);
  screen.updateWorldMatrix(true, false);
  const corners = [];
  for (const x of [-size.z / 2, size.z / 2])
    for (const y of [-size.y / 2, size.y / 2])
      corners.push(screen.localToWorld(new THREE.Vector3(x, y, 0)));
  const point = screen.getWorldPosition(new THREE.Vector3());
  const direction = screen.getWorldDirection(new THREE.Vector3());
  // Read from just above the desk; the tilted glass faces down toward the mouse.
  direction.y = 0.12;
  direction.normalize();
  const frame = (aspect) => frameSurface(corners, direction, aspect);

  let section = 0;
  function setSection(index) {
    section = index;
    if (!texture.image) return;
    const visible = Math.min(
      1,
      (size.y / size.z) * (texture.image.width / texture.image.height),
    );
    texture.repeat.y = visible;
    texture.offset.y = (1 - visible) * (1 - section / 2);
  }
  screen.visible = false;
  const texture = new THREE.TextureLoader().load('/resume/page.png', () => {
    setSection(section);
    screen.visible = true;
  });
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  screen.material.map = texture;
  return { name: 'Résumé', point, frame, setSection };
}
