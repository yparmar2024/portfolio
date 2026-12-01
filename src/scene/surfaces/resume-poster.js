import * as THREE from 'three';
import { frameSurface } from './inspection-frame.js';

// Size and placement in the exported room's local coordinates.
const posterWidth = 0.78;
const posterHeight = posterWidth * (11 / 8.5);

export function createResumePoster(root, renderer) {
  const texture = new THREE.TextureLoader().load('/resume/page.png');
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const page = new THREE.Mesh(
    new THREE.PlaneGeometry(posterWidth, posterHeight),
    new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }),
  );
  // The door is batched into the static room mesh. Mount the paper just
  // ahead of the panel molding and above the handle.
  page.position.set(0, 1.61, -0.074);
  page.rotation.y = Math.PI;
  page.userData.interaction = 'résumé';
  root.add(page);
  const corners = [];
  for (const x of [-posterWidth / 2, posterWidth / 2])
    for (const y of [-posterHeight / 2, posterHeight / 2])
      corners.push(page.localToWorld(new THREE.Vector3(x, y, 0)));
  const point = page.getWorldPosition(new THREE.Vector3());
  const direction = page.getWorldDirection(new THREE.Vector3());
  const frame = (aspect) =>
    frameSurface(corners, direction, aspect, { width: 0.94, height: 0.89 });

  return { name: 'Résumé', point, frame };
}
