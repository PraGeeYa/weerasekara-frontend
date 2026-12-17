// Estimation helpers. Results are estimates only: customers should confirm with their contractor.

// Blocks for a wall. Nominal face 16 × 8 in (includes a mortar joint) = 128 sq in ≈ 0.889 sq ft per block.
export const blocksForWall = ({ length, height, openings = 0, wastagePct = 5, faceW = 16, faceH = 8 }) => {
  const area = Math.max(0, Number(length) * Number(height) - Number(openings || 0));
  const perBlock = (faceW * faceH) / 144;
  const net = area / perBlock;
  const total = Math.ceil(net * (1 + Number(wastagePct) / 100));
  return { area, net: Math.ceil(net), total: Number.isFinite(total) ? total : 0 };
};

// Paving blocks for an area (sq ft). Default ≈ 4.5 blocks per sq ft for a standard interlocking block.
export const pavingForArea = ({ length, width, perSqFt = 4.5, wastagePct = 5 }) => {
  const area = Math.max(0, Number(length) * Number(width));
  const total = Math.ceil(area * perSqFt * (1 + Number(wastagePct) / 100));
  return { area, total: Number.isFinite(total) ? total : 0 };
};

// Concrete volume for a slab in cubic feet and cubic metres.
export const concreteVolume = ({ length, width, thicknessIn }) => {
  const cubicFt = Math.max(0, Number(length) * Number(width) * (Number(thicknessIn) / 12));
  return { cubicFt, cubicM: cubicFt * 0.0283168 };
};

// Fence posts along a boundary.
export const fencePosts = ({ length, spacing }) => {
  const l = Number(length);
  const s = Number(spacing);
  if (!l || !s) return { total: 0 };
  return { total: Math.ceil(l / s) + 1 };
};
