import React, { useMemo } from "react";
import {
  AbsoluteFill,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import {
  CodeToken,
  LYRIC_LINES,
  LyricLine,
  SONG_META,
  TOKEN_COLORS,
  TokenType,
} from "./lyricsData";

const LINE_HEIGHT = 68;
const CHAR_WIDTH = 20.47; // DejaVu Sans Mono 34px advance width
const CODE_LEFT_PAD = 96;
const EDITOR_WIDTH = 1600;
const EDITOR_HEIGHT = 960;

interface LineProgress {
  visibleChars: number;
  floatChars: number;
  totalChars: number;
  activeTokenType: TokenType;
  isTyping: boolean;
  isComplete: boolean;
}

function getLineProgress(line: LyricLine, frame: number): LineProgress {
  const fullText = line.tokens.map((t) => t.text).join("");
  const totalChars = fullText.length;

  if (frame < line.startFrame) {
    return {
      visibleChars: 0,
      floatChars: 0,
      totalChars,
      activeTokenType: line.tokens[0]?.type ?? "variable",
      isTyping: false,
      isComplete: false,
    };
  }

  let floatChars = 0;
  let charAcc = 0;
  for (const w of line.words) {
    const wLen = w.text.length;
    if (frame >= w.endFrame) {
      charAcc += wLen;
      floatChars = charAcc;
    } else if (frame >= w.startFrame) {
      const p = interpolate(frame, [w.startFrame, w.endFrame], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const eased = 1 - Math.pow(1 - p, 1.4);
      floatChars = charAcc + eased * wLen;
      break;
    } else {
      floatChars = charAcc;
      break;
    }
  }

  const visibleChars = Math.min(totalChars, Math.floor(floatChars));

  let counted = 0;
  let activeTokenType: TokenType =
    line.tokens[line.tokens.length - 1]?.type ?? "variable";
  for (const tok of line.tokens) {
    if (visibleChars <= counted + tok.text.length) {
      activeTokenType = tok.type;
      break;
    }
    counted += tok.text.length;
  }

  return {
    visibleChars,
    floatChars,
    totalChars,
    activeTokenType,
    isTyping: frame >= line.startFrame && visibleChars < totalChars,
    isComplete: visibleChars >= totalChars,
  };
}

function renderSlicedTokens(
  tokens: CodeToken[],
  visibleChars: number,
  showHighlightBox: boolean
): React.ReactNode {
  let remaining = visibleChars;
  const nodes: React.ReactNode[] = [];

  tokens.forEach((tok, idx) => {
    if (remaining <= 0) return;
    const slice = tok.text.slice(0, remaining);
    remaining -= slice.length;
    const color = TOKEN_COLORS[tok.type];
    const isHighlighted = Boolean(
      tok.highlight && showHighlightBox && slice === tok.text
    );

    nodes.push(
      <span
        key={idx}
        style={{
          color,
          position: "relative",
          textShadow:
            tok.type === "string" || tok.type === "function"
              ? `0 0 18px ${color}55`
              : undefined,
          ...(isHighlighted
            ? {
                backgroundColor: "rgba(251, 113, 133, 0.16)",
                border: "1px solid rgba(251, 113, 133, 0.72)",
                borderRadius: 5,
                padding: "0 3px",
                margin: "0 1px",
                boxShadow: "0 0 20px rgba(251, 113, 133, 0.4)",
              }
            : {}),
        }}
      >
        {slice}
      </span>
    );
  });

  return nodes;
}

export function computeCamPath(durationInFrames: number) {
  const topOffset = 82;

  const getWordSpan = (charOffset: number, wordText: string) => {
    const trimmed = wordText.trim();
    if (trimmed.length > 0) {
      const lead = wordText.indexOf(trimmed);
      const ls = charOffset + lead;
      const le = ls + trimmed.length;
      return {
        cx: CODE_LEFT_PAD + ((ls + le) / 2) * CHAR_WIDTH,
        width: trimmed.length * CHAR_WIDTH,
      };
    }
    return {
      cx: CODE_LEFT_PAD + (charOffset + wordText.length / 2) * CHAR_WIDTH,
      width: wordText.length * CHAR_WIDTH,
    };
  };

  // Precompute per-line word spans and line-level safe zoom (prevents per-word zoom pumping)
  const lineMeta = LYRIC_LINES.map((ln) => {
    let off = 0;
    let maxW = 0;
    const spans = ln.words.map((w) => {
      const s = getWordSpan(off, w.text);
      off += w.text.length;
      if (s.width > maxW) maxW = s.width;
      return { ...s, w };
    });
    const safeLineZoom = Math.min(3.55, 1080 / Math.max(290, maxW + 170));
    return { ln, spans, safeLineZoom };
  });

  // 1. Build continuous, non-stopping raw target arrays (zero stop-start steps)
  const rawX = new Array<number>(durationInFrames);
  const rawY = new Array<number>(durationInFrames);
  const rawZ = new Array<number>(durationInFrames);

  for (let f = 0; f < durationInFrames; f++) {
    let lIdx = 0;
    for (let i = 0; i < LYRIC_LINES.length; i++) {
      if (f >= LYRIC_LINES[i].startFrame) {
        lIdx = i;
      }
    }

    const meta = lineMeta[lIdx];
    const { ln, spans, safeLineZoom } = meta;

    // Continuous piecewise-linear glide through word centers across the line
    let tx = spans[0].cx;
    let activeTxt = spans[0].w.text;
    let activeW = spans[0].width;
    for (let wi = 0; wi < spans.length; wi++) {
      const curS = spans[wi];
      const nextS = spans[wi + 1];
      if (f < curS.w.startFrame) {
        tx = curS.cx;
        activeTxt = curS.w.text;
        activeW = curS.width;
        break;
      }
      if (f <= curS.w.endFrame) {
        const prevCx = wi > 0 ? spans[wi - 1].cx : curS.cx;
        const t =
          (f - curS.w.startFrame) /
          Math.max(1, curS.w.endFrame - curS.w.startFrame);
        tx = wi === 0 ? curS.cx : prevCx + t * (curS.cx - prevCx);
        activeTxt = curS.w.text;
        activeW = curS.width;
        break;
      }
      if (nextS && f < nextS.w.startFrame) {
        const t =
          (f - curS.w.endFrame) /
          Math.max(1, nextS.w.startFrame - curS.w.endFrame);
        tx = curS.cx + t * (nextS.cx - curS.cx);
        activeTxt = curS.w.text;
        activeW = Math.max(curS.width, nextS.width);
        break;
      }
      tx = curS.cx;
      activeTxt = curS.w.text;
      activeW = curS.width;
    }

    let ty = topOffset + lIdx * LINE_HEIGHT;
    const prevMeta = lineMeta[lIdx - 1];
    const nextMeta = lineMeta[lIdx + 1];

    // Smooth post-line S-curve carriage return: holds last word cleanly, then glides to next line
    if (prevMeta && f < ln.startFrame + 12) {
      const prevLast = prevMeta.spans[prevMeta.spans.length - 1];
      const transStart = prevMeta.ln.endFrame;
      const transEnd = ln.startFrame + 12;
      const tp = Math.max(
        0,
        Math.min(1, (f - transStart) / Math.max(1, transEnd - transStart))
      );
      const stp = tp * tp * (3 - 2 * tp);
      const prevY = topOffset + (lIdx - 1) * LINE_HEIGHT;
      tx = prevLast.cx + stp * (spans[0].cx - prevLast.cx);
      ty = prevY + stp * (ty - prevY);
    }

    const isDrop =
      f >= SONG_META.dropStartFrame && f <= SONG_META.dropEndFrame;
    const wordFitZoom = 1080 / Math.max(280, activeW + 175);
    let tz = activeTxt.includes(SONG_META.highlightWord)
      ? Math.min(3.95, wordFitZoom)
      : Math.min(safeLineZoom, wordFitZoom);

    // Gentle zoom breath across carriage return
    const nearLineEnd = nextMeta && Math.abs(f - ln.endFrame) <= 12;
    const nearLineStart = prevMeta && Math.abs(f - ln.startFrame) <= 12;
    if (nearLineEnd || nearLineStart) {
      tz = Math.min(tz, 2.35);
    } else if (isDrop && activeTxt.includes(SONG_META.highlightWord)) {
      tz = Math.min(3.95, wordFitZoom);
    }

    rawX[f] = tx;
    rawY[f] = ty;
    rawZ[f] = tz;
  }

  // 2. Zero-phase symmetric Gaussian smoothing (C-infinity smooth, ZERO lag!)
  const gaussianSmooth = (arr: number[], sigma: number) => {
    const n = arr.length;
    const radius = Math.ceil(sigma * 3);
    const kernel: number[] = [];
    for (let k = -radius; k <= radius; k++) {
      kernel.push(Math.exp(-(k * k) / (2 * sigma * sigma)));
    }
    const res = new Array<number>(n);
    for (let i = 0; i < n; i++) {
      let sum = 0;
      let wSum = 0;
      for (let k = -radius; k <= radius; k++) {
        const idx = Math.max(0, Math.min(n - 1, i + k));
        const w = kernel[k + radius];
        sum += arr[idx] * w;
        wSum += w;
      }
      res[i] = sum / wSum;
    }
    return res;
  };

  const smoothX = gaussianSmooth(rawX, 9.0);
  const smoothY = gaussianSmooth(rawY, 12.0);
  const smoothZ = gaussianSmooth(rawZ, 18.0);

  // 3. Derive silky 3D camera banking (rotateX/Y/Z) from smooth camera velocity
  const rawRx = new Array<number>(durationInFrames);
  const rawRy = new Array<number>(durationInFrames);
  const rawRz = new Array<number>(durationInFrames);

  for (let f = 0; f < durationInFrames; f++) {
    const prevF = Math.max(0, f - 1);
    const vx = smoothX[f] - smoothX[prevF];
    const vy = smoothY[f] - smoothY[prevF];

    const normX = (smoothX[f] - 420) / 360;
    const normY = (smoothY[f] - 340) / 260;

    rawRy[f] =
      -normX * 7.5 -
      Math.max(-8.0, Math.min(8.0, vx * 0.75)) +
      Math.sin(f * 0.015) * 2.2;
    rawRx[f] =
      -normY * 5.8 +
      Math.max(-4.5, Math.min(4.5, vy * 0.45)) +
      Math.cos(f * 0.012) * 2.0;
    rawRz[f] =
      Math.max(-3.6, Math.min(3.6, vx * 0.32)) +
      Math.sin(f * 0.011) * 1.4;
  }

  const smoothRx = gaussianSmooth(rawRx, 14.0);
  const smoothRy = gaussianSmooth(rawRy, 14.0);
  const smoothRz = gaussianSmooth(rawRz, 14.0);

  const out: {
    zoom: number;
    x: number;
    y: number;
    rx: number;
    ry: number;
    rz: number;
  }[] = [];

  for (let f = 0; f < durationInFrames; f++) {
    out.push({
      zoom: smoothZ[f],
      x: smoothX[f],
      y: smoothY[f],
      rx: smoothRx[f],
      ry: smoothRy[f],
      rz: smoothRz[f],
    });
  }

  return out;
}

export const LyricVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // 2-stage (C1-smooth) causal exponential smoothing camera trajectory
  const camPath = useMemo(
    () => computeCamPath(durationInFrames),
    [durationInFrames]
  );

  const {
    zoom,
    x: camX,
    y: camY,
    rx: rotX,
    ry: rotY,
    rz: rotZ,
  } = camPath[Math.min(frame, camPath.length - 1)];

  const breatheX = Math.sin(frame * 0.025) * 1.4;
  const breatheY = Math.cos(frame * 0.021) * 1.1;

  let activeIdx = 0;
  for (let i = 0; i < LYRIC_LINES.length; i++) {
    if (frame >= LYRIC_LINES[i].startFrame) {
      activeIdx = i;
    }
  }
  const activeLine = LYRIC_LINES[activeIdx];
  const activeProg = getLineProgress(activeLine, frame);
  const caretColor = TOKEN_COLORS[activeProg.activeTokenType];
  const caretBlink = activeProg.isTyping
    ? 1
    : 0.65 + 0.35 * Math.sin(frame * 0.25);

  const outroFade = interpolate(
    frame,
    [durationInFrames - 20, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const bloomPulse = 0.88 + 0.12 * Math.sin(frame * 0.06);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#030407",
        overflow: "hidden",
        fontFamily: "\"JetBrains Mono\", \"Fira Code\", \"DejaVu Sans Mono\", \"Ubuntu Mono\", monospace"
      }}
    >
      <Audio src={staticFile(SONG_META.audioFile)} />

      {/* Midnight Obsidian Ambient Background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 35% 35%, rgba(125, 211, 252, 0.09) 0%, transparent 55%), radial-gradient(circle at 70% 65%, rgba(251, 113, 133, 0.10) 0%, transparent 55%), #030407",
          opacity: outroFade,
        }}
      />

      {/* Layer 1: Ultra-Macro 3D Follow-Cam */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          perspective: "1100px",
          opacity: outroFade,
        }}
      >
        <div
          style={{
            width: EDITOR_WIDTH,
            height: EDITOR_HEIGHT,
            flexShrink: 0,
            position: "relative",
            transformStyle: "preserve-3d",
            transform: `scale(${zoom}) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg) translate3d(${EDITOR_WIDTH / 2 - (camX + breatheX)}px, ${EDITOR_HEIGHT / 2 - (camY + breatheY)}px, 0px)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: "rgba(6, 8, 14, 0.72)",
              overflow: "visible",
            }}
          >
            <div style={{ position: "relative", paddingTop: 48 }}>
              {LYRIC_LINES.map((line, idx) => {
                if (frame < line.startFrame && idx > activeIdx) {
                  return null;
                }
                const prog = getLineProgress(line, frame);
                const isActive = idx === activeIdx;
                const dist = Math.abs(idx - activeIdx);

                // Layer 4: Layered Depth-of-Field (DOF)
                const blurPx =
                  dist === 0
                    ? 0
                    : dist === 1
                    ? 1.5
                    : Math.min(3.8, 2.5 + (dist - 2) * 0.7);
                const lineOpacity =
                  dist === 0
                    ? 1
                    : dist === 1
                    ? 0.36
                    : Math.max(0.12, 0.22 - (dist - 2) * 0.05);

                const topY = 48 + idx * LINE_HEIGHT;
                const showHighlightBox = frame >= SONG_META.dropStartFrame;

                return (
                  <React.Fragment key={line.id}>
                    {/* Layer 2: Active-Line Glass Bar */}
                    {isActive && (
                      <div
                        style={{
                          position: "absolute",
                          top: topY,
                          left: 0,
                          right: 0,
                          height: LINE_HEIGHT,
                          background:
                            "linear-gradient(90deg, rgba(196,181,253,0.05) 0%, rgba(125,211,252,0.03) 60%, transparent 100%)",
                          borderTop: "1px solid rgba(196, 181, 253, 0.16)",
                          borderBottom: "1px solid rgba(125, 211, 252, 0.12)",
                          pointerEvents: "none",
                        }}
                      />
                    )}

                    {/* Main Code Line */}
                    <div
                      style={{
                        position: "absolute",
                        top: topY,
                        left: 0,
                        right: 0,
                        height: LINE_HEIGHT,
                        display: "flex",
                        alignItems: "center",
                        fontSize: 34,
                        lineHeight: `${LINE_HEIGHT}px`,
                        whiteSpace: "pre",
                        filter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
                        opacity: lineOpacity,
                      }}
                    >
                      <span
                        style={{
                          display: "inline-block",
                          width: CODE_LEFT_PAD,
                          boxSizing: "border-box",
                          textAlign: "right",
                          paddingRight: 22,
                          fontSize: 20,
                          color: isActive ? "#94A3B8" : "#475569",
                          userSelect: "none",
                          flexShrink: 0,
                        }}
                      >
                        {line.id}
                      </span>

                      <span
                        style={{
                          position: "relative",
                          display: "inline-flex",
                          alignItems: "center",
                        }}
                      >
                        {renderSlicedTokens(
                          line.tokens,
                          prog.visibleChars,
                          showHighlightBox
                        )}

                        {/* Layer 3: Token-Adaptive Caret Glow */}
                        {isActive && (
                          <span
                            style={{
                              display: "inline-block",
                              width: 3,
                              height: 36,
                              verticalAlign: "middle",
                              marginLeft: 1,
                              backgroundColor: caretColor,
                              opacity: caretBlink,
                              boxShadow: `0 0 12px ${caretColor}, 0 0 28px ${caretColor}aa`,
                              position: "relative",
                            }}
                          >
                            <span
                              style={{
                                position: "absolute",
                                top: "50%",
                                left: "50%",
                                width: 110,
                                height: 110,
                                transform: `translate(-50%, -50%) scale(${bloomPulse})`,
                                borderRadius: "50%",
                                background: `radial-gradient(circle, ${caretColor}3a 0%, ${caretColor}00 70%)`,
                                pointerEvents: "none",
                              }}
                            />
                          </span>
                        )}

                        {line.pillAt &&
                          frame >= line.pillAt.start &&
                          frame <= line.pillAt.end && (
                            <span
                              style={{
                                marginLeft: 8,
                                backgroundColor: "rgba(251, 113, 133, 0.14)",
                                border: "1px solid rgba(251, 113, 133, 0.48)",
                                borderRadius: 999,
                                padding: "1.5px 7px",
                                fontSize: 8.5,
                                lineHeight: "14px",
                                color: "#FB7185",
                                boxShadow: "0 0 14px rgba(251, 113, 133, 0.28)",
                                opacity: interpolate(
                                  frame,
                                  [
                                    line.pillAt.start,
                                    line.pillAt.start + 12,
                                    line.pillAt.end - 12,
                                    line.pillAt.end,
                                  ],
                                  [0, 1, 1, 0],
                                  {
                                    extrapolateLeft: "clamp",
                                    extrapolateRight: "clamp",
                                  }
                                ),
                              }}
                            >
                              {line.pillAt.text}
                            </span>
                          )}
                      </span>
                    </div>

                    {/* Layer 2: Mirror Reflection */}
                    {isActive && (
                      <div
                        style={{
                          position: "absolute",
                          top: topY + LINE_HEIGHT - 10,
                          left: 0,
                          right: 0,
                          height: LINE_HEIGHT,
                          display: "flex",
                          alignItems: "center",
                          fontSize: 34,
                          lineHeight: `${LINE_HEIGHT}px`,
                          whiteSpace: "pre",
                          transform: "scaleY(-1)",
                          opacity: 0.34,
                          filter: "blur(0.75px)",
                          WebkitMaskImage:
                            "linear-gradient(to top, rgba(0,0,0,0.95) 0%, transparent 80%)",
                          maskImage:
                            "linear-gradient(to top, rgba(0,0,0,0.95) 0%, transparent 80%)",
                          pointerEvents: "none",
                        }}
                      >
                        <span
                          style={{
                            display: "inline-block",
                            width: CODE_LEFT_PAD,
                            boxSizing: "border-box",
                            paddingRight: 22,
                            flexShrink: 0,
                          }}
                        />
                        <span>
                          {renderSlicedTokens(
                            line.tokens,
                            prog.visibleChars,
                            false
                          )}
                        </span>
                      </div>
                    )}

                    {/* IntelliSense Popup */}
                    {line.intellisenseAt &&
                      frame >= line.intellisenseAt.start &&
                      frame <= line.intellisenseAt.end && (
                        <div
                          style={{
                            position: "absolute",
                            top: topY + LINE_HEIGHT + 10,
                            left:
                              CODE_LEFT_PAD +
                              Math.max(0, prog.totalChars - 9) * CHAR_WIDTH,
                            backgroundColor: "rgba(11, 15, 25, 0.96)",
                            border: "1px solid rgba(125, 211, 252, 0.38)",
                            borderRadius: 6,
                            padding: "5px 10px",
                            boxShadow:
                              "0 10px 28px rgba(0,0,0,0.75), 0 0 20px rgba(125,211,252,0.18)",
                            zIndex: 20,
                            opacity: interpolate(
                              frame,
                              [
                                line.intellisenseAt.start,
                                line.intellisenseAt.start + 10,
                                line.intellisenseAt.end - 10,
                                line.intellisenseAt.end,
                              ],
                              [0, 1, 1, 0],
                              {
                                extrapolateLeft: "clamp",
                                extrapolateRight: "clamp",
                              }
                            ),
                          }}
                        >
                          <div
                            style={{
                              fontSize: 10,
                              color: "#7DD3FC",
                              fontWeight: 600,
                            }}
                          >
                            {line.intellisenseAt.label}
                          </div>
                          <div
                            style={{
                              fontSize: 8.5,
                              color: "#94A3B8",
                              marginTop: 2,
                            }}
                          >
                            {line.intellisenseAt.detail}
                          </div>
                        </div>
                      )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Rack-Focus Soft Radial Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 85% 65% at 50% 50%, transparent 45%, rgba(3, 4, 7, 0.72) 85%, #030407 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Top Subtle Breadcrumb Bar Overlay */}
      <div
        style={{
          position: "absolute",
          top: 72,
          left: 64,
          right: 64,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 24,
          color: "rgba(148, 163, 184, 0.55)",
          letterSpacing: "0.04em",
          opacity: outroFade,
          pointerEvents: "none",
        }}
      >
        <span>
          {SONG_META.breadcrumb}{" "}
          <span
            style={{
              color:
                SONG_META.langBadge === "PY"
                  ? "rgba(250, 204, 21, 0.85)"
                  : "rgba(125, 211, 252, 0.78)",
              fontWeight: 600,
            }}
          >
            {SONG_META.langBadge}
          </span>{" "}
          <span style={{ color: "rgba(226, 232, 240, 0.78)" }}>
            {SONG_META.fileName}
          </span>
        </span>
        <span style={{ fontSize: 20, letterSpacing: "0.08em" }}>UTF-8</span>
      </div>

      {/* Subtle Bottom Song Watermark */}
      <div
        style={{
          position: "absolute",
          bottom: 84,
          left: 0,
          right: 0,
          textAlign: "center",
          fontSize: 24,
          letterSpacing: "0.22em",
          color: "rgba(226, 232, 240, 0.5)",
          textTransform: "uppercase",
          opacity: outroFade,
        }}
      >
        {SONG_META.artist} — {SONG_META.title}
      </div>
    </AbsoluteFill>
  );
};
