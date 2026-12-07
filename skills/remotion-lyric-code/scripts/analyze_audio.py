#!/usr/bin/env python3
"""Inspect audio file: convert to clean M4A (start_time=0), print true duration,
60fps frame count, 0.1s RMS curve, and optional faster-whisper word timestamps."""

import math
import os
import struct
import subprocess
import sys
import wave


def main():
    if len(sys.argv) < 3:
        print(f"Usage: {sys.argv[0]} <input_audio> <output_m4a>")
        sys.exit(1)

    src = sys.argv[1]
    out_m4a = sys.argv[2]
    os.makedirs(os.path.dirname(os.path.abspath(out_m4a)), exist_ok=True)
    tmp_wav = out_m4a + ".tmp16k.wav"

    # 1. Convert to clean M4A (AAC 192k, 44.1kHz, start_time=0)
    subprocess.run(
        ["ffmpeg", "-y", "-i", src, "-c:a", "aac", "-b:a", "192k", "-ar", "44100", out_m4a],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    # 2. Decode to 16kHz mono WAV for exact duration & RMS
    subprocess.run(
        ["ffmpeg", "-y", "-i", out_m4a, "-ac", "1", "-ar", "16000", "-f", "wav", tmp_wav],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    with wave.open(tmp_wav, "rb") as w:
        sr = w.getframerate()
        n = w.getnframes()
        dur = n / sr
        raw = w.readframes(n)

    samples = struct.unpack(f"<{n}h", raw)
    step = int(sr * 0.1)
    print(f"Clean M4A: {out_m4a}")
    print(f"True duration: {dur:.3f}s | 60fps frames: {round(dur * 60)}")
    print("\nPer-second RMS summary:")
    for sec in range(int(dur) + 1):
        s_i = sec * sr
        e_i = min(len(samples), (sec + 1) * sr)
        if s_i >= e_i:
            continue
        chunk = samples[s_i:e_i]
        rms = math.sqrt(sum(x * x for x in chunk) / len(chunk)) / 32768.0
        pk = max(abs(x) for x in chunk) / 32768.0
        print(f"  {sec:3d}s (f={sec*60:4d}): rms={rms:.3f} pk={pk:.3f} {'#' * int(rms * 40)}")

    # 3. Optional faster-whisper word timestamps (avoids av.open metadata_errors bug)
    try:
        import numpy as np
        from faster_whisper import WhisperModel

        audio = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
        model = WhisperModel("base.en", device="cpu", compute_type="int8")
        segments, _ = model.transcribe(
            audio,
            word_timestamps=True,
            beam_size=5,
            no_speech_threshold=0.95,
            log_prob_threshold=-4.0,
            condition_on_previous_text=False,
        )
        print("\nWord timestamps (60fps):")
        for seg in segments:
            for w in seg.words or []:
                print(
                    f"  f={round(w.start*60):4d}..{round(w.end*60):4d} "
                    f"({w.start:5.2f}s-{w.end:5.2f}s): {w.word}"
                )
    except ImportError:
        print("\n[info] faster-whisper not installed; skipping word-level ASR.")
    finally:
        if os.path.exists(tmp_wav):
            os.remove(tmp_wav)


if __name__ == "__main__":
    main()
