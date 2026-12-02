/**
 * High-resolution HTML5 Canvas Certificate of Participation Renderer
 * Matches the official Adobe Express for Education vibrant header/footer spectrum template.
 */

/**
 * Draw the top vibrant Adobe Express spectrum banner (pink/red -> orange -> yellow -> lime green)
 * matching the official Adobe Express for Education certificate template.
 */
function drawTopSpectrumBanner(ctx, W, bandH) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, bandH);
  ctx.clip();

  // Base horizontal spectrum: Magenta-Red -> Orange -> Yellow -> Vibrant Lime
  const baseGrad = ctx.createLinearGradient(0, 0, W, 0);
  baseGrad.addColorStop(0.0, '#ff004c');
  baseGrad.addColorStop(0.24, '#ff2e38');
  baseGrad.addColorStop(0.42, '#ff9a00');
  baseGrad.addColorStop(0.62, '#ffe800');
  baseGrad.addColorStop(0.84, '#9ee500');
  baseGrad.addColorStop(1.0, '#62d900');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, bandH);

  // Bottom-left vibrant magenta/fuchsia radial glow (matches Image 2 bottom-left of header)
  const pinkGlow = ctx.createRadialGradient(130, bandH + 20, 20, 180, bandH, 460);
  pinkGlow.addColorStop(0, '#ff00e1');
  pinkGlow.addColorStop(0.55, 'rgba(255, 0, 195, 0.78)');
  pinkGlow.addColorStop(1, 'rgba(255, 0, 150, 0)');
  ctx.fillStyle = pinkGlow;
  ctx.fillRect(0, 0, W, bandH);

  // Upper-left crisp Adobe red accent wash
  const redGlow = ctx.createRadialGradient(120, 10, 10, 140, 20, 340);
  redGlow.addColorStop(0, 'rgba(255, 10, 50, 0.85)');
  redGlow.addColorStop(1, 'rgba(255, 10, 50, 0)');
  ctx.fillStyle = redGlow;
  ctx.fillRect(0, 0, W, bandH);

  // Subtle top dark hairline border (matches Image 2 top edge)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, W, 6);

  // Delicate white line-art pencil + creative loop flourish on the right side (matches Image 2)
  drawCreativePencilArt(ctx, W - 210, bandH);

  ctx.restore();
}

/**
 * Draw the minimalist white line-art pencil & flowing creative loops in the top-right header.
 */
function drawCreativePencilArt(ctx, cx, bandH) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const tipY = bandH - 42;
  const shaftTopY = bandH - 148;

  // Pencil shaft (3 parallel clean vertical lines)
  ctx.beginPath();
  ctx.moveTo(cx - 16, shaftTopY);
  ctx.lineTo(cx - 16, tipY - 30);
  ctx.moveTo(cx, shaftTopY - 8);
  ctx.lineTo(cx, tipY - 26);
  ctx.moveTo(cx + 16, shaftTopY);
  ctx.lineTo(cx + 16, tipY - 30);
  // Pencil cone & tip
  ctx.moveTo(cx - 16, tipY - 30);
  ctx.lineTo(cx, tipY);
  ctx.lineTo(cx + 16, tipY - 30);
  // Tip collar line
  ctx.moveTo(cx - 16, tipY - 30);
  ctx.quadraticCurveTo(cx, tipY - 22, cx + 16, tipY - 30);
  ctx.stroke();

  // Pencil tip point fill
  ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
  ctx.beginPath();
  ctx.moveTo(cx - 5, tipY - 10);
  ctx.lineTo(cx, tipY);
  ctx.lineTo(cx + 5, tipY - 10);
  ctx.closePath();
  ctx.fill();

  // Subtle horizontal sketch lines beneath pencil tip
  ctx.beginPath();
  ctx.moveTo(cx - 88, tipY + 14);
  ctx.lineTo(cx + 110, tipY + 14);
  ctx.moveTo(cx - 122, tipY + 23);
  ctx.lineTo(cx + 106, tipY + 23);
  ctx.moveTo(cx - 56, tipY + 32);
  ctx.lineTo(cx + 54, tipY + 32);
  ctx.stroke();

  // Creative flowing loops radiating above the pencil
  ctx.beginPath();
  ctx.moveTo(cx - 16, shaftTopY);
  ctx.bezierCurveTo(cx - 48, shaftTopY - 45, cx - 128, shaftTopY - 35, cx - 122, shaftTopY - 90);
  ctx.bezierCurveTo(cx - 116, shaftTopY - 140, cx - 42, shaftTopY - 135, cx - 64, shaftTopY - 82);
  ctx.bezierCurveTo(cx - 80, shaftTopY - 42, cx - 165, shaftTopY - 68, cx - 185, shaftTopY - 138);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx, shaftTopY - 8);
  ctx.bezierCurveTo(cx - 18, shaftTopY - 72, cx - 72, shaftTopY - 120, cx - 35, shaftTopY - 162);
  ctx.bezierCurveTo(cx + 2, shaftTopY - 196, cx + 62, shaftTopY - 140, cx + 22, shaftTopY - 96);
  ctx.bezierCurveTo(cx - 12, shaftTopY - 58, cx + 52, shaftTopY - 32, cx + 92, shaftTopY - 78);
  ctx.bezierCurveTo(cx + 125, shaftTopY - 116, cx + 82, shaftTopY - 165, cx + 148, shaftTopY - 156);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + 16, shaftTopY);
  ctx.bezierCurveTo(cx + 56, shaftTopY - 40, cx + 115, shaftTopY - 22, cx + 138, shaftTopY - 78);
  ctx.bezierCurveTo(cx + 158, shaftTopY - 124, cx + 112, shaftTopY - 160, cx + 175, shaftTopY - 180);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draw the bottom vibrant Adobe Express cool-to-hot spectrum footer band (sky blue -> purple -> magenta -> hot pink).
 */
function drawBottomSpectrumBanner(ctx, W, H, bandH) {
  const y = H - bandH;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, y, W, bandH);
  ctx.clip();

  const footGrad = ctx.createLinearGradient(0, y, W, y);
  footGrad.addColorStop(0.0, '#45a7ff');
  footGrad.addColorStop(0.18, '#7448ff');
  footGrad.addColorStop(0.32, '#8b00ff');
  footGrad.addColorStop(0.56, '#df00e8');
  footGrad.addColorStop(0.78, '#ff009d');
  footGrad.addColorStop(1.0, '#ff0a5c');
  ctx.fillStyle = footGrad;
  ctx.fillRect(0, y, W, bandH);

  // Subtle vertical luminous sheen on left transition (matches Image 2)
  const leftSheen = ctx.createLinearGradient(0, y, W * 0.22, y);
  leftSheen.addColorStop(0, 'rgba(110, 210, 255, 0.25)');
  leftSheen.addColorStop(0.92, 'rgba(130, 80, 255, 0.12)');
  leftSheen.addColorStop(1, 'rgba(130, 80, 255, 0)');
  ctx.fillStyle = leftSheen;
  ctx.fillRect(0, y, W * 0.22, bandH);

  ctx.restore();
}

/**
 * Render the Certificate of Participation onto an HTMLCanvasElement and return a PNG Data URL.
 * @param {{ studentName: string, schoolName: string, studentClass: string, section?: string, refId: string, dateStr: string }} info
 * @returns {string} PNG Data URL
 */
export function renderCertificateDataUrl({ studentName, schoolName, studentClass, section = '', refId, dateStr }) {
  const W = 1600;
  const H = 1000;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const topBandH = 315;
  const bottomBandH = 162;

  // 1. Clean pure white center background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // 2. Official Adobe Express vibrant top & bottom spectrum bands (Image 2 style)
  drawTopSpectrumBanner(ctx, W, topBandH);
  drawBottomSpectrumBanner(ctx, W, H, bottomBandH);

  // 3. Top-Left Lockup inside Header Band: "Adobe" (white) + "Express" (black) / "for Education" (black)
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '800 32px "Segoe UI", Inter, Arial, sans-serif';
  const adobeTxt = 'Adobe ';
  const adobeW = ctx.measureText(adobeTxt).width;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(adobeTxt, 48, 66);
  ctx.fillStyle = '#0f172a';
  ctx.fillText('Express', 48 + adobeW, 66);
  ctx.font = '800 30px "Segoe UI", Inter, Arial, sans-serif';
  ctx.fillText('for Education', 48, 102);
  ctx.restore();

  // 4. Prominent White Title inside Top Spectrum Header: "Adobe Express for Education Creative Activity"
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(15, 23, 42, 0.18)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 48px "Segoe UI", Inter, Arial, sans-serif';
  ctx.fillText('Adobe Express for Education', W / 2, 168, 1020);
  ctx.font = '900 56px "Segoe UI", Inter, Arial, sans-serif';
  ctx.fillText('Creative Activity', W / 2, 236, 1020);
  ctx.restore();

  // 5. Center White Body: Certificate of Participation
  ctx.textAlign = 'center';

  // Main Heading: "Certificate of Participation"
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 58px "Segoe UI", Inter, Arial, sans-serif';
  ctx.fillText('Certificate of Participation', W / 2, 420);

  // Subtitle: "This is presented to"
  ctx.fillStyle = '#1e293b';
  ctx.font = '700 28px "Segoe UI", Inter, Arial, sans-serif';
  ctx.fillText('This is presented to', W / 2, 474);

  // Student Name (prominent elegant italic serif)
  const cleanName = String(studentName || 'Student Name').trim();
  const cleanSchool = String(schoolName || 'School Name').trim();
  const cleanGrade = String(studentClass || '').trim();
  const cleanSec = String(section || '').trim();
  const gradeLabel = cleanSec ? `${cleanGrade}-${cleanSec}` : cleanGrade;
  const schoolGradeLine = gradeLabel ? `${cleanSchool}, ${gradeLabel}` : cleanSchool;

  const nameSize = cleanName.length > 28 ? 46 : 56;
  ctx.fillStyle = '#1e1b4b';
  ctx.font = `italic 600 ${nameSize}px Georgia, "Palatino Linotype", "Book Antiqua", serif`;
  ctx.fillText(cleanName, W / 2, 562, 1180);

  // Signature Clean Divider Rule (matching Image 2)
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 380, 588);
  ctx.lineTo(W / 2 + 380, 588);
  ctx.stroke();

  // School & Grade directly below the rule
  ctx.fillStyle = '#334155';
  ctx.font = '600 25px "Segoe UI", Inter, Arial, sans-serif';
  ctx.fillText(schoolGradeLine, W / 2, 634, 1200);

  // Citation Paragraph (polished spelling & professional wording)
  ctx.fillStyle = '#1e293b';
  ctx.font = '500 24px "Segoe UI", Inter, Arial, sans-serif';
  ctx.fillText(
    'for actively participating in the Adobe Express for Education Creative Activity',
    W / 2,
    712,
    1320,
  );
  ctx.fillText(
    'and demonstrating creativity and innovative use of the platform.',
    W / 2,
    752,
    1320,
  );

  // 6. Bottom Spectrum Band Metadata (matches Image 2's "The certificate is awarded on:")
  const footerTextY = H - bottomBandH / 2 + 10;

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 26px "Segoe UI", Inter, Arial, sans-serif';
  ctx.fillText(`The certificate is awarded on: ${dateStr}`, W - 64, footerTextY);

  return canvas.toDataURL('image/png');
}
