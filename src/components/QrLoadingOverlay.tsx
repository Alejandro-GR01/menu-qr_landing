import { useEffect, useRef, useState } from "react";

type Phase = "build" | "lockin" | "scan" | "gold" | "flash" | "reveal" | "done";

interface QrRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface QrData {
  rects: QrRect[];
  size: number;
}

const QR_SRC = `${import.meta.env.BASE_URL}gr-svg.svg`;

// Timing (ms)
const BUILD_DURATION = 700;
const LOCKIN_DURATION = 120;
const SCAN_DURATION = 420;
const GOLD_HOLD_DURATION = 260;
const FLASH_DURATION = 120;
const REVEAL_DURATION = 380;
const MAX_OVERLAY_DURATION = 4000;

function getQrDisplaySize(): number {
  if (typeof window === "undefined") return 220;
  // Fit the QR inside the phone screen (phone SVG: 340px wide, screen is 222/280 of width).
  const phoneW = Math.min(340, window.innerWidth * 0.78);
  const phoneH = Math.min(620, window.innerHeight * 0.8);
  const screenW = phoneW * (222 / 280);
  const screenH = phoneH * (476 / 540);
  const displaySize = Math.min(
    Math.floor(screenW * 0.72),
    Math.floor(screenH * 0.72),
    Math.floor(window.innerWidth * 0.52),
    Math.floor(window.innerHeight * 0.38),
  );
  return Math.max(160, displaySize);
}

function parseViewBoxSize(svgText: string): number {
  const match = svgText.match(
    /viewBox\s*=\s*["']\s*[-\d.]+\s+[-\d.]+\s+([-\d.]+)\s+([-\d.]+)\s*["']/i,
  );
  if (!match) return 512;
  const width = parseFloat(match[1]);
  const height = parseFloat(match[2]);
  if (Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0) {
    return Math.min(width, height);
  }
  return 512;
}

function readNumAttr(attrs: string, name: string): number | null {
  const match = attrs.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']+)["']`, "i"));
  if (!match) return null;
  const value = parseFloat(match[1]);
  return Number.isFinite(value) ? value : null;
}

function parseQrRects(svgText: string): QrData {
  const rects: QrRect[] = [];
  const size = parseViewBoxSize(svgText);

  // Primary format: <rect x="..." y="..." width="..." height="..." />
  const rectTagRegex = /<rect\b([^>]*)\/?>/gi;
  let rectMatch: RegExpExecArray | null;
  while ((rectMatch = rectTagRegex.exec(svgText)) !== null) {
    const attrs = rectMatch[1];
    const x = readNumAttr(attrs, "x") ?? 0;
    const y = readNumAttr(attrs, "y") ?? 0;
    const w = readNumAttr(attrs, "width");
    const h = readNumAttr(attrs, "height");
    if (w === null || h === null) continue;
    if (w <= 0 || h <= 0) continue;
    // Skip full-background rects if present.
    if (w >= size && h >= size) continue;
    rects.push({ x, y, w, h });
  }

  // Fallback format: <path d="..." /> with rectangular segments.
  if (rects.length === 0) {
    const pathRegex = /<path[^>]*\bd="([^"]*)"/g;
    let match: RegExpExecArray | null;

    while ((match = pathRegex.exec(svgText)) !== null) {
      const d = match[1];
      const segments = d.replace(/z/g, "Z").split("Z");
      for (const raw of segments) {
        const seg = raw.trim();
        if (!seg) continue;
        const nums = seg.match(/-?[0-9]+(?:\.[0-9]+)?/g);
        if (!nums || nums.length < 8) continue;
        const xs: number[] = [];
        const ys: number[] = [];
        for (let i = 0; i + 1 < nums.length; i += 2) {
          xs.push(parseFloat(nums[i]));
          ys.push(parseFloat(nums[i + 1]));
        }
        if (xs.length < 4) continue;
        const x = Math.min(...xs);
        const y = Math.min(...ys);
        const w = Math.max(...xs) - x;
        const h = Math.max(...ys) - y;
        // Skip full background
        if (w >= size && h >= size) continue;
        if (w <= 0 || h <= 0) continue;
        rects.push({ x, y, w, h });
      }
    }
  }

  // CRT scan order: top-to-bottom, left-to-right
  rects.sort((a, b) => a.y - b.y || a.x - b.x);
  return { rects, size };
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface QrLoadingOverlayProps {
  onReady?: () => void;
  onDone?: () => void;
}

export function QrLoadingOverlay({ onReady, onDone }: QrLoadingOverlayProps) {
  const [phase, setPhase] = useState<Phase>(() =>
    prefersReducedMotion() ? "done" : "build",
  );
  const [revealProgress, setRevealProgress] = useState(0);
  const [qrDisplaySize, setQrDisplaySize] = useState(() => getQrDisplaySize());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number>(0);
  const timersRef = useRef<number[]>([]);
  const doneRef = useRef(false);
  const notifiedRef = useRef(false);
  const onReadyRef = useRef(onReady);
  const onDoneRef = useRef(onDone);
  const readyNotifiedRef = useRef(false);
  const qrRectsRef = useRef<QrRect[]>([]);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);
  const qrDrawMetaRef = useRef<{
    displaySize: number;
    scale: number;
    offsetX: number;
    offsetY: number;
    dpr: number;
  } | null>(null);

  useEffect(() => {
    if (phase !== "done") return;
    if (!readyNotifiedRef.current) {
      readyNotifiedRef.current = true;
      onReadyRef.current?.();
    }
    if (notifiedRef.current) return;
    notifiedRef.current = true;
    onDoneRef.current?.();
  }, [phase]);

  useEffect(() => {
    if (phase === "done") return;

    let cancelled = false;
    const timers = timersRef.current;

    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        if (!cancelled && !doneRef.current) fn();
      }, ms);
      timers.push(id);
    };

    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      setPhase("done");
    };

    // Fail-open: never block the page longer than MAX_OVERLAY_DURATION.
    const safetyId = window.setTimeout(() => {
      if (!cancelled) finish();
    }, MAX_OVERLAY_DURATION);
    timers.push(safetyId);

    const startRevealMask = () => {
      if (cancelled || doneRef.current) return;
      setPhase("reveal");
      if (!readyNotifiedRef.current) {
        readyNotifiedRef.current = true;
        onReadyRef.current?.();
      }
      const start = performance.now();
      const tick = (now: number) => {
        if (cancelled || doneRef.current) return;
        const t = Math.min(1, (now - start) / REVEAL_DURATION);
        // ease-out cubic
        const eased = 1 - Math.pow(1 - t, 3);
        setRevealProgress(eased);
        if (t < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          finish();
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    };

    const startSequenceAfterBuild = () => {
      if (cancelled || doneRef.current) return;
      setPhase("lockin");
      schedule(() => {
        setPhase("scan");
        schedule(() => {
          setPhase("gold");
          schedule(() => {
            setPhase("flash");
            schedule(() => {
              startRevealMask();
            }, FLASH_DURATION);
          }, GOLD_HOLD_DURATION);
        }, SCAN_DURATION);
      }, LOCKIN_DURATION);
    };

    const runBuild = (qr: QrData) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        finish();
        return;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        finish();
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const displaySize = getQrDisplaySize();
      setQrDisplaySize(displaySize);
      canvas.width = Math.floor(displaySize * dpr);
      canvas.height = Math.floor(displaySize * dpr);
      canvas.style.width = `${displaySize}px`;
      canvas.style.height = `${displaySize}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Map the full QR (including quiet zone) to the canvas.
      const qrSize = qr.size;
      const scale = displaySize / qrSize;
      const offsetX = 0;
      const offsetY = 0;

      qrRectsRef.current = qr.rects;
      qrDrawMetaRef.current = { displaySize, scale, offsetX, offsetY, dpr };

      const clear = () => {
        ctx.clearRect(0, 0, displaySize, displaySize);
      };

      const drawModule = (r: QrRect) => {
        const x = offsetX + r.x * scale;
        const y = offsetY + r.y * scale;
        const w = r.w * scale;
        const h = r.h * scale;
        // Snap to device pixels to avoid hairline gaps while keeping crisp module edges.
        const px = Math.round(x * dpr);
        const py = Math.round(y * dpr);
        const pw = Math.max(1, Math.round((x + w) * dpr) - px);
        const ph = Math.max(1, Math.round((y + h) * dpr) - py);
        ctx.fillRect(px / dpr, py / dpr, pw / dpr, ph / dpr);
      };

      clear();
      ctx.fillStyle = "#ffffff";

      const { rects } = qr;
      const total = rects.length;
      if (total === 0) {
        startSequenceAfterBuild();
        return;
      }

      const start = performance.now();
      let lastCount = 0;

      const tick = (now: number) => {
        if (cancelled || doneRef.current) return;
        const t = Math.min(1, (now - start) / BUILD_DURATION);
        // ease-out quad for a quick but smooth fill
        const eased = 1 - (1 - t) * (1 - t);
        const count = Math.min(total, Math.floor(eased * total));

        if (count > lastCount) {
          ctx.fillStyle = "#ffffff";
          for (let i = lastCount; i < count; i++) {
            drawModule(rects[i]);
          }
          lastCount = count;
        }

        if (t < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          // final clean draw
          clear();
          ctx.fillStyle = "#ffffff";
          for (let i = 0; i < total; i++) {
            drawModule(rects[i]);
          }
          startSequenceAfterBuild();
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    };

    const load = async () => {
      try {
        const res = await fetch(QR_SRC, { cache: "force-cache" });
        if (!res.ok) throw new Error(`QR fetch failed: ${res.status}`);
        const text = await res.text();
        if (cancelled) return;
        const qr = parseQrRects(text);
        runBuild(qr);
      } catch {
        if (!cancelled) finish();
      }
    };

    load();

    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      for (const id of timers) window.clearTimeout(id);
      timers.length = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Gold moment: repaint QR modules in gold before flash/reveal.
  useEffect(() => {
    if (phase !== "gold" && phase !== "flash") return;
    const canvas = canvasRef.current;
    const meta = qrDrawMetaRef.current;
    const rects = qrRectsRef.current;
    if (!canvas || !meta || rects.length === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { displaySize, scale, offsetX, offsetY, dpr } = meta;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, displaySize, displaySize);
    ctx.fillStyle = "#b8860b";

    for (const r of rects) {
      const x = offsetX + r.x * scale;
      const y = offsetY + r.y * scale;
      const w = r.w * scale;
      const h = r.h * scale;
      const px = Math.round(x * dpr);
      const py = Math.round(y * dpr);
      const pw = Math.max(1, Math.round((x + w) * dpr) - px);
      const ph = Math.max(1, Math.round((y + h) * dpr) - py);
      ctx.fillRect(px / dpr, py / dpr, pw / dpr, ph / dpr);
    }
  }, [phase]);

  if (phase === "done") return null;

  // Center mask reveal: open a transparent hole from center so the page shows through.
  const holeRadius = Math.max(0, revealProgress) * 150;
  const maskImage =
    phase === "reveal"
      ? `radial-gradient(circle at 50% 50%, transparent 0, transparent ${holeRadius}vmax, black ${holeRadius + 2}vmax)`
      : undefined;
  // Mask opens a center hole (page shows through). Fade QR/phone content faster so the reveal reads clean.
  const overlayOpacity = 1;
  const contentOpacity = phase === "reveal" ? Math.max(0, 1 - revealProgress * 2.2) : 1;

  const showGold = phase === "gold" || phase === "flash";
  const showScan = phase === "scan" || phase === "gold" || phase === "flash";
  const showFlash = phase === "flash";

  return (
    <div
      className="qr-overlay"
      aria-hidden="true"
      style={{
        opacity: overlayOpacity,
        maskImage,
        WebkitMaskImage: maskImage,
      }}
    >
      <div className="qr-overlay__inner">
        <div className="qr-overlay__stage" style={{ opacity: contentOpacity }}>
          <div className="qr-overlay__qr-wrap">
            <canvas ref={canvasRef} className="qr-overlay__canvas" />
          </div>

          {showScan && (
            <div className="qr-overlay__phone" aria-hidden="true">
              <svg
                viewBox="260 30 280 540"
                className="qr-overlay__phone-svg"
                role="presentation"
                focusable="false"
              >
                <defs>
                  <mask id="qr-phone-screen-mask">
                    <rect x="260" y="30" width="280" height="540" fill="white" />
                    <rect x="289" y="62" width="222" height="476" rx="34" fill="black" />
                  </mask>
                </defs>

                {/* Side buttons */}
                <rect
                  x={274}
                  y={140}
                  width={5}
                  height={25}
                  rx={2}
                  fill={showGold ? "var(--color-gold)" : "#2a2a2a"}
                />
                <rect
                  x={274}
                  y={180}
                  width={5}
                  height={50}
                  rx={2}
                  fill={showGold ? "var(--color-gold)" : "#2a2a2a"}
                />
                <rect
                  x={274}
                  y={240}
                  width={5}
                  height={50}
                  rx={2}
                  fill={showGold ? "var(--color-gold)" : "#2a2a2a"}
                />
                <rect
                  x={521}
                  y={190}
                  width={5}
                  height={70}
                  rx={2}
                  fill={showGold ? "var(--color-gold)" : "#2a2a2a"}
                />

                {/* Phone body (screen area cut out so QR shows through) */}
                <rect
                  x={277}
                  y={50}
                  width={246}
                  height={500}
                  rx={44}
                  fill="#151515"
                  mask="url(#qr-phone-screen-mask)"
                />
                {/* Phone outline */}
                <rect
                  x={277}
                  y={50}
                  width={246}
                  height={500}
                  rx={44}
                  fill="none"
                  stroke={showGold ? "var(--color-gold)" : "#3a3a3a"}
                  strokeWidth={4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Inner bezel */}
                <rect
                  x={289}
                  y={62}
                  width={222}
                  height={476}
                  rx={34}
                  fill="none"
                  stroke={showGold ? "var(--color-gold)" : "#2a2a2a"}
                  strokeWidth={2}
                  opacity={showGold ? 0.8 : 0.45}
                />
                {/* Notch / Dynamic Island */}
                <rect
                  x={365}
                  y={78}
                  width={70}
                  height={14}
                  rx={7}
                  fill={showGold ? "var(--color-gold)" : "#1a1a1a"}
                  opacity={showGold ? 0.85 : 0.9}
                />
                {/* Home indicator */}
                <rect
                  x={360}
                  y={524}
                  width={80}
                  height={5}
                  rx={2.5}
                  fill={showGold ? "var(--color-gold)" : "#2a2a2a"}
                  opacity={showGold ? 0.9 : 0.7}
                />
              </svg>
            </div>
          )}

          {showScan && (
            <div className="qr-overlay__scan-frame-shell" aria-hidden="true">
              <div
                className={`qr-overlay__scan-frame${showGold ? " qr-overlay__scan-frame--flash" : ""}`}
                style={{ width: qrDisplaySize, height: qrDisplaySize }}
              >
                <span className="qr-overlay__scan-corner qr-overlay__scan-corner--tl" />
                <span className="qr-overlay__scan-corner qr-overlay__scan-corner--tr" />
                <span className="qr-overlay__scan-corner qr-overlay__scan-corner--br" />
                <span className="qr-overlay__scan-corner qr-overlay__scan-corner--bl" />
              </div>
            </div>
          )}
        </div>
      </div>

      {showFlash && <div className="qr-overlay__flash" />}
    </div>
  );
}
