---
name: remotion-lyric-code
description: Use when making 9:16 Remotion lyric-code videos from audio.
version: 2.1.0
author: Amri + Hermes Agent
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [remotion, video, lyrics, motion-design, 9x16, python, typescript]
---

# Remotion Lyric-Code Motion Design Skill

Gunakan skill ini setiap kali pengguna mengirim **file musik + judul lagu** dan meminta dibuatkan **video lirik koding** bergaya sinematik *ultra-macro* 3D VS Code (`1080×1920`, `60 fps`).

## When to Use
- Pengguna mengirim file audio dan judul lagu untuk dijadikan video lirik koding vertikal (`9:16`).
- Pengguna ingin video koding Python atau TypeScript yang kata-katanya sinkron dengan timeline vokal lagu.

## 1. Alur Kerja Wajib (Audio → Kode → Render)

1. **Inspeksi Audio Terlebih Dahulu (Jangan Menebak):**
   - Jalankan `scripts/analyze_audio.py <input_audio> <out_m4a>` untuk:
     - Mengonversi audio ke `.m4a` bersih (`start_time=0.000`, menghindari bug durasi palsu pada file hasil trim seperti HappyScribe).
     - Mengukur durasi sebenarnya (`durationInFrames = round(duration * 60)`).
     - Menghasilkan kurva RMS per `0.1s` dan timestamp vokal per kata (`faster-whisper`, kirim array `float32` dari `wave` langsung agar bebas bug `av.open`).
   - Jika `0.0s–2.0s` mengandung potongan vokal sebelum bait utama, periksa dengan Whisper + RMS vokal (`300–3200Hz`) agar awal klip tidak kosong saat vokal berbunyi.
2. **Tulis Lirik dengan Sintaks Beragam (`src/lyricsData.ts`):**
   - Set `SONG_META.langBadge` (`"PY"` emas untuk Python, `"TS"` cyan untuk TypeScript) dan `fileName` sesuai bahasa yang dipilih.
   - **Hindari format monoton** (jangan semua baris berupa dot-chaining yang sama). Variasikan konstruksi bahasa per baris sambil menjaga urutan kata vokal tetap verbatim:
     - **Python (default direkomendasikan bila pengguna tidak menspesifikasikan):** kombinasikan `lambda` + kwargs, type annotation + walrus (`:=`), `with ... as ...:` + subscript `[]`, indentasi `for a, b in ...:`, `return {...}` dict literal, `if x in [...] and ...:`, `yield f"...{...}"`, tuple unpacking + list comprehension, inline ternary (`a if b else c`), dan bare tuple `return`.
     - **TypeScript:** kombinasikan arrow callback, chained calls, destructuring, `return`, template literal, dan generic type hint.
   - Pastikan `words.map(w => w.text).join("") === tokens.map(t => t.text).join("")` pada setiap baris (verifikasi dengan Node sebelum render).
   - Beri `startFrame` & `endFrame` per kata sesuai hasil analisis vokal.
3. **Kamera 2-Stage Causal Smoothing & Word-Centered Framing (`src/LyricVideo.tsx`):**
   - **Word-Centered + Cursor-on-Right:** Kunci `camX` di titik tengah huruf kata aktif (`wordCenterX`, otomatis melewati indentasi spasi) dengan zoom `3.7x–4.3x` agar satu kata memenuhi `≥ 2/5` lebar layar di tengah dan kursor menyala berada di sisi kanan.
   - **2-Stage Causal Exponential Smoothing (`sx1 → sx2`) Adaptif Tempo:**
     - Lag filter 2-tahap `≈ 2 / alphaPos`. Sesuaikan dengan tempo lagu:
       - Ballad pelan (~70–95 BPM, durasi kata 25–45 frame): `alphaPos = 0.095`, drop `0.13`, transisi `0.085`.
       - Upbeat/groovy (~110–135+ BPM, durasi kata 10–25 frame): `alphaPos = 0.16`, drop `0.20`, transisi `0.11` agar kata tidak tertinggal di luar layar.
   - **Transisi Antar Baris:** Gunakan jembatan *S-curve* dari `line.endFrame - 4` hingga `nextLine.startFrame + 8` agar perpindahan baris halus.
   - **Rotasi 3D Ekspresif:** `rotateY` (`±8.5°`), `rotateX` (`±6.5°`), `rotateZ` (`±4°`) dengan `perspective: 1100px`.
   - **Anchor Dinamis:** `EDITOR_HEIGHT = 960` (muat 10+ baris berindentasi + refleksi + popup), posisi horizontal IntelliSense dihitung dinamis (`CODE_LEFT_PAD + Math.max(0, prog.totalChars - 9) * CHAR_WIDTH`), dan `outroFade` `20` frame bila klip berakhir tepat di drop.
4. **Pitfall CSS & Runtime Wajib Dihindari:**
   - Nomor baris `<span>` **wajib** memakai `display: "inline-block"`, `width: CODE_LEFT_PAD`, `boxSizing: "border-box"`, `flexShrink: 0`.
   - Container editor di dalam parent flex **wajib** memakai `flexShrink: 0`.
   - Pada Chromium 129+ / Linux ARM64, set `Config.setChromeMode("chrome-for-testing")` (dan `Config.setBrowserExecutable("/usr/bin/chromium")` bila memakai Chromium sistem) di `remotion.config.ts`.
5. **Verifikasi Visual & Render Chunked (Aman untuk RAM 4 GB):**
   - Render still frame momen kunci (`npx remotion still`) dan inspeksi posisi kata + kursor sebelum full render.
   - Jalankan Remotion Studio (`--port 3100 --host 0.0.0.0`) untuk live preview/tweak bersama pengguna.
   - Gunakan `scripts/render_chunked.sh` (80 frame/chunk, `--concurrency=1`, kill Chromium antar chunk, lalu stitch dengan `ffmpeg -c:v copy` + audio master `.m4a`).
