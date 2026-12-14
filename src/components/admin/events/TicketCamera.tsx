"use client";
import { useEffect, useRef, useState } from "react";
export function TicketCamera({ onCode }: { onCode: (value: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let closed = false,
      stream: MediaStream | undefined,
      timer: number;
    function stop() {
      stream?.getTracks().forEach((t) => t.stop());
      window.clearTimeout(timer);
    }
    function fail() {
      stop();
      if (!closed) setError(true);
    }
    async function start() {
      const v = video.current!;
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      if (closed) return stop();
      v.srcObject = stream;
      await v.play();
      const decode = (await import("jsqr")).default;
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      function read() {
        if (closed) return;
        try {
          if (v.readyState >= 2 && v.videoWidth) {
            const size = Math.min(v.videoWidth, v.videoHeight);
            const n = Math.min(720, size);
            canvas.width = canvas.height = n;
            ctx.drawImage(
              v,
              (v.videoWidth - size) / 2,
              (v.videoHeight - size) / 2,
              size,
              size,
              0,
              0,
              n,
              n,
            );
            const code = decode(ctx.getImageData(0, 0, n, n).data, n, n);
            if (code) {
              stop();
              onCode(code.data);
              return;
            }
          }
          timer = window.setTimeout(read, 180);
        } catch {
          fail();
        }
      }
      read();
    }
    start().catch(fail);
    return () => {
      closed = true;
      stop();
    };
  }, [onCode]);
  return error ? (
    <p role="alert">
      Camera unavailable. Allow camera access over HTTPS or enter the ticket
      reference below.
    </p>
  ) : (
    <video
      ref={video}
      muted
      playsInline
      className="mx-auto aspect-square w-full max-w-sm rounded-xl bg-ink-900 object-cover"
      aria-label="Scan ticket QR code"
    />
  );
}
