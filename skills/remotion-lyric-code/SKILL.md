---
name: remotion-lyric-code
description: Use when making 9:16 Remotion lyric-code videos from audio.
version: 2.0.0
author: Amri + Hermes Agent
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [remotion, video, lyrics, motion-design, 9x16, typescript]
---

# Remotion Lyric-Code Motion Design Skill

Gunakan skill ini setiap kali pengguna mengirim **file musik + judul lagu** dan meminta dibuatkan **video lirik koding** bergaya sinematik *ultra-macro* 3D VS Code (`1080×1920`, `60 fps`).

## When to Use
- Pengguna mengirim file audio dan judul lagu untuk dijadikan video lirik koding vertikal (`9:16`).
- Pengguna ingin video koding TypeScript yang kata-katanya sinkron dengan timeline vokal lagu.

## 1. Alur Kerja Wajib (Audio → Kode → Render)

1. **Inspeksi Audio Terlebih Dahulu (Jangan Menebak):**
   - Jalankan `scripts/analyze_audio.py <input_audio> <out_m4a>` untuk:
     - Mengonversi audio ke `.m4a` bersih (`start_time=0.000`, menghindari bug durasi palsu pada file hasil trim seperti HappyScribe).
     - Mengukur durasi sebenarnya (`durationInFrames = round(duration * 60)`).
     - Menghasilkan kurva RMS per `0.1s` dan timestamp vokal per kata (`faster-whisper`, kirim array `float32` dari `wave` langsung agar bebas bug `av.open`).
2. **Tulis Lirik Langsung Sebagai Sintaks TypeScript (`src/lyricsData.ts`):**
   - Ubah lirik vokal langsung menjadi rantai panggilan/ekspresi TypeScript yang identik dengan kata yang dinyanyikan (misal `I (didn't.know(what.I.Was(looking.for)))`).
   - Pastikan `words.map(w => w.text).join("") === tokens.map(t => t.text).join("")` pada setiap baris.
   - Beri `startFrame` & `endFrame` per kata sesuai hasil analisis vokal.
3. **Kamera 2-Stage Causal Smoothing & Word-Centered Framing (`src/LyricVideo.tsx`):**
   - **Word-Centered + Cursor-on-Right:** Kunci `camX` di titik tengah huruf kata aktif (`wordCenterX`) dengan zoom `3.7x–4.3x` agar satu kata memenuhi `≥ 2/5` lebar layar di tengah dan kursor menyala berada di sisi kanan.
   - **2-Stage Causal Exponential Smoothing (`sx1 → sx2`):** Gunakan filter eksponensial 2-tahap + target kontinu (*smoothstep*) agar tidak ada patahan kecepatan dan kamera tidak pernah mendahului lirik.
   - **Transisi Antar Baris:** Gunakan jembatan *S-curve* dari `line.endFrame - 4` hingga `nextLine.startFrame + 8` dengan alpha lebih lembut (`0.085` X / `0.075` Y) agar perpindahan baris tidak kaku.
   - **Rotasi 3D Ekspresif:** `rotateY` (`±8.5°`), `rotateX` (`±6.5°`), `rotateZ` (`±4°`) dengan `perspective: 1100px`, lookback panjang saat lagu pelan (`alphaRot = 0.055`) dan lebih responsif saat drop (`alphaRot = 0.11`).
4. **Pitfall CSS Wajib Dihindari:**
   - Nomor baris `<span>` **wajib** memakai `display: "inline-block"`, `width: CODE_LEFT_PAD`, `boxSizing: "border-box"`, `flexShrink: 0` (jika `inline` biasa, `width` diabaikan dan teks bergeser ke kiri).
   - Container editor di dalam parent flex **wajib** memakai `flexShrink: 0` agar lebarnya tidak menyusut mengikuti lebar kanvas `1080px`.
   - Pada Chromium 129+, set `Config.setChromeMode("chrome-for-testing")` di `remotion.config.ts`.
5. **Verifikasi Visual & Render Chunked (Aman untuk RAM 4 GB):**
   - Render still frame momen kunci (`npx remotion still`) sebelum full render.
   - Gunakan `scripts/render_chunked.sh` (80 frame/chunk, `--concurrency=1`, kill Chromium antar chunk, lalu stitch dengan `ffmpeg -c:v copy` + audio master `.m4a`).
