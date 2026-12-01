import type { RibbonOption, WrappingOption } from '../config/bouquetCatalog';
import { BOUQUET_STUDIO_COPY } from '../config/bouquetCatalog';
import type { ComposedFlowerLayer } from './bouquetComposer';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load bouquet asset: ${src}`));
    img.src = src;
  });
}

/**
 * Renders the full composed bouquet (wrapping paper, layered transparent PNG flowers,
 * satin ribbon bow, and 18th birthday dedication) onto a 1200x1500 offscreen Canvas
 * and returns a high-resolution PNG Blob.
 */
export async function exportBouquetPng(
  layers: readonly ComposedFlowerLayer[],
  wrapping: WrappingOption,
  ribbon: RibbonOption,
): Promise<Blob> {
  const width = 1200;
  const height = 1500;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable for bouquet export.');
  }

  // Warm luxury florist studio backdrop
  const bg = ctx.createRadialGradient(width * 0.5, height * 0.38, 40, width * 0.5, height * 0.5, width * 0.8);
  bg.addColorStop(0, '#2b1a23');
  bg.addColorStop(1, '#140c11');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Back wrapping paper cone
  ctx.save();
  ctx.fillStyle = wrapping.foldColor;
  ctx.beginPath();
  ctx.moveTo(width * 0.24, height * 0.44);
  ctx.lineTo(width * 0.5, height * 0.28);
  ctx.lineTo(width * 0.76, height * 0.44);
  ctx.lineTo(width * 0.57, height * 0.84);
  ctx.lineTo(width * 0.43, height * 0.84);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Draw layered photorealistic flower cutouts in zIndex order
  const sorted = [...layers].sort((a, b) => a.zIndex - b.zIndex);
  const uniquePaths = Array.from(new Set(sorted.map((l) => l.asset.imagePath)));
  const imageMap = new Map<string, HTMLImageElement>();
  await Promise.all(
    uniquePaths.map(async (p) => {
      try {
        imageMap.set(p, await loadImage(p));
      } catch {
        // Skip failed asset gracefully
      }
    }),
  );

  for (const layer of sorted) {
    const img = imageMap.get(layer.asset.imagePath);
    if (!img) continue;
    const drawW = 290 * layer.scale;
    const drawH = (img.naturalHeight / Math.max(1, img.naturalWidth)) * drawW;
    const cx = layer.xNorm * width;
    const cy = layer.yNorm * (height * 0.88);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((layer.rotationDeg * Math.PI) / 180);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    ctx.drawImage(img, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
    ctx.restore();
  }

  // Front folded wrapping flaps
  ctx.save();
  ctx.fillStyle = wrapping.primaryColor;
  ctx.beginPath();
  ctx.moveTo(width * 0.27, height * 0.52);
  ctx.lineTo(width * 0.51, height * 0.63);
  ctx.lineTo(width * 0.57, height * 0.85);
  ctx.lineTo(width * 0.43, height * 0.85);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = wrapping.foldColor;
  ctx.beginPath();
  ctx.moveTo(width * 0.73, height * 0.52);
  ctx.lineTo(width * 0.49, height * 0.63);
  ctx.lineTo(width * 0.57, height * 0.85);
  ctx.lineTo(width * 0.43, height * 0.85);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Satin ribbon collar & bow
  ctx.save();
  ctx.fillStyle = ribbon.color;
  ctx.fillRect(width * 0.42, height * 0.69, width * 0.16, 26);
  ctx.beginPath();
  ctx.ellipse(width * 0.46, height * 0.703, 38, 18, -0.25, 0, Math.PI * 2);
  ctx.ellipse(width * 0.54, height * 0.703, 38, 18, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = ribbon.highlight;
  ctx.beginPath();
  ctx.arc(width * 0.5, height * 0.703, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Subtle 18th birthday dedication
  ctx.save();
  ctx.fillStyle = '#E5C99B';
  ctx.font = 'italic 34px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(BOUQUET_STUDIO_COPY.exportDedication, width * 0.5, height * 0.935);
  ctx.restore();

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to encode bouquet PNG.'));
    }, 'image/png');
  });
}

