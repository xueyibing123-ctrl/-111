import { Vector3, MathUtils } from 'three';

// Generate a random point inside a sphere
export const getRandomSpherePoint = (radius: number): Vector3 => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;
  const sinPhi = Math.sin(phi);
  return new Vector3(
    r * sinPhi * Math.cos(theta),
    r * sinPhi * Math.sin(theta),
    r * Math.cos(phi)
  );
};

// Generate a point on a cone surface (Christmas tree shape)
export const getConePoint = (
  height: number,
  baseRadius: number,
  yOffset: number = -2
): Vector3 => {
  // y goes from 0 to height
  const y = Math.random() * height;
  // radius at this y
  const currentRadius = baseRadius * (1 - y / height);
  const angle = Math.random() * Math.PI * 2;
  
  const x = Math.cos(angle) * currentRadius;
  const z = Math.sin(angle) * currentRadius;
  
  // Add some irregularity
  const jitter = 0.2;
  return new Vector3(
    x + (Math.random() - 0.5) * jitter,
    y + yOffset + (Math.random() - 0.5) * jitter,
    z + (Math.random() - 0.5) * jitter
  );
};