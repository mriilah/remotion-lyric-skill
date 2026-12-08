# remotion-lyric-code-skill

Skill & template siap pakai untuk AI Coding Agents (Hermes Agent, Antigravity, Claude Code, Codex) guna membuat video lirik koding vertikal (`9:16`, `1080×1920`, `60 fps`) di **Remotion** secara otomatis — cukup kirimkan **file musik** dan **judul lagu**.

## Fitur Utama
- **Audio-First Word-Level Sync:** Mengukur durasi asli audio (`ffmpeg` WAV decode, menghindari metadata duration palsu pada file trimmed), kurva RMS per `0.1s`, dan timestamp per kata via `faster-whisper`.
- **Sintaks Kode Beragam (Python & TypeScript):** Mendukung badge bahasa (`PY` / `TS`) dengan struktur kode variatif per baris — mulai dari `lambda`, type annotation + walrus (`:=`), `with ... as ...:`, indented `for`, `return {...}`, `if ... in [...]`, `yield f"..."`, list comprehension, hingga ternary `if/else`.
- **Word-Centered + Cursor-on-Right Macro Framing:** Zoom `3.7x–4.3x` menjaga kata aktif tepat di tengah layar (`≥ 2/5` lebar layar) dengan kursor menyala di sisi kanan.
- **Tempo-Adaptive 2-Stage Causal Smoothing:** Pergerakan kamera `X`, `Y`, `Zoom`, dan `rotateX/Y/Z` (`±6.5° / ±8.5° / ±4°`) adaptif terhadap tempo lagu (ballad vs upbeat) tanpa mendahului vokal, dengan jembatan *S-curve* antar baris.
- **4 Lapisan Visual Ultra-Macro:**
  1. Kamera 3D *follow-cam* (`perspective: 1100px`)
  2. *Active-line glass bar* + pantulan cermin terbalik (`scaleY(-1)` + gradient mask)
  3. *Token-adaptive caret glow*, kotak *highlight*, *IntelliSense popup* ber-anchor dinamis, dan *ErrorLens pill*
  4. *Layered Depth-of-Field (DOF)* blur bertingkat
- **Encoding Anti-Pecah & Low-RAM Chunked Render:** `PNG` → `yuv420p`, `bt709`, `16M`, `-g 60`, plus skrip render per-chunk (`80` frame) agar stabil di perangkat RAM 4 GB / ARM64.

## Cara Pakai
1. Salin folder `skills/remotion-lyric-code` ke direktori skills agen Anda (mis. `~/.hermes/skills/creative/` atau `.agents/skills/`).
2. Kirim file audio (`.mp3`, `.flac`, `.m4a`, `.wav`) ke agen lalu tulis:
   > *"Buatkan video lirik koding gaya Python dari lagu ini, judulnya [Artis - Judul Lagu]."*
