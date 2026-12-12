import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { AppItem } from '../types/app';
import { hexToRgb } from '../utils/storefront';

interface HeroMediaProps {
  app: AppItem;
  activeColor: string;
}

/**
 * Renders the hero visual stage on the right/background:
 * - High-res poster <img> always present immediately (fast LCP, zero broken frames)
 * - Autoplaying <video> layer (uses `app.previewVideoUrl` if provided, or streams
 *   an atmospheric theme-matched motion preview via canvas.captureStream)
 * - Graceful mute/unmute & play/pause controls
 */
export function HeroMedia({ app, activeColor }: HeroMediaProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [app.id]);

  // Procedural ambient video stream + real previewVideoUrl support
  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // If app provides a real MP4/WebM URL, try it first
    if (app.previewVideoUrl) {
      video.srcObject = null;
      video.src = app.previewVideoUrl;
      video.muted = isMuted;
      if (isPlaying && !prefersReducedMotion) {
        video.play().catch(() => {});
      }
      return;
    }

    // Otherwise synthesize a smooth 24fps atmospheric video stream on <video>
    if (prefersReducedMotion || typeof canvas.captureStream !== 'function') {
      setVideoReady(false);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { r, g, b } = hexToRgb(activeColor);
    const particles = Array.from({ length: 28 }, (_, idx) => ({
      x: (idx * 73) % canvas.width,
      y: (idx * 47) % canvas.height,
      speed: 0.4 + (idx % 5) * 0.28,
      radius: 1.5 + (idx % 3) * 1.1,
      alpha: 0.25 + (idx % 4) * 0.14,
    }));

    let rafId = 0;
    let tick = 0;

    const drawFrame = () => {
      tick += 0.02;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Soft sweeping atmospheric aura matching dominant color
      const cx = canvas.width * (0.58 + Math.sin(tick * 0.6) * 0.08);
      const cy = canvas.height * (0.42 + Math.cos(tick * 0.5) * 0.06);
      const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, canvas.width * 0.52);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.26)`);
      grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, 0.08)`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Theme-specific subtle kinetic accents (particles / horizon / audio bars)
      if (app.motionTheme === 'audio-spectrum') {
        for (let i = 0; i < 24; i++) {
          const barH = 22 + Math.sin(tick * 2.8 + i * 0.65) * 20;
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.28)`;
          ctx.fillRect(140 + i * 18, canvas.height * 0.66 - barH, 8, barH * 2);
        }
      } else {
        for (const p of particles) {
          p.y -= p.speed;
          if (p.y < -8) p.y = canvas.height + 8;
          ctx.beginPath();
          ctx.arc(p.x + Math.sin(tick + p.y * 0.02) * 8, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${Math.min(255, r + 60)}, ${Math.min(255, g + 60)}, ${Math.min(255, b + 60)}, ${p.alpha})`;
          ctx.fill();
        }
      }

      if (isPlaying) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    try {
      const stream = canvas.captureStream(24);
      video.src = '';
      video.srcObject = stream;
      video.muted = isMuted;
      if (isPlaying) {
        video
          .play()
          .then(() => setVideoReady(true))
          .catch(() => setVideoReady(false));
      }
    } catch {
      setVideoReady(false);
    }

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [app.id, app.previewVideoUrl, app.motionTheme, activeColor, isPlaying, isMuted]);

  const togglePlay = () => {
    const video = videoRef.current;
    const next = !isPlaying;
    setIsPlaying(next);
    if (video) {
      if (next) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    const next = !isMuted;
    setIsMuted(next);
    if (video) {
      video.muted = next;
    }
  };

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Hidden offscreen synthesis canvas */}
      <canvas
        ref={canvasRef}
        width={640}
        height={360}
        className="hidden"
        aria-hidden="true"
      />

      {/* Right-aligned hero artwork stage with seamless feathered alpha fade */}
      <div className="hero-media-mask-x absolute inset-y-0 right-0 w-full lg:w-[74%]">
        <div className="hero-media-mask-y relative h-full w-full">
          {!imageError ? (
            <img
              key={app.id}
              src={app.heroImage}
              alt={`${app.title} showcase artwork`}
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover object-center transition-opacity duration-500 ease-out"
            />
          ) : (
            <div
              className="h-full w-full"
              style={{
                background: `radial-gradient(circle at 60% 45%, ${activeColor}55, transparent 75%)`,
              }}
            />
          )}

          {/* Autoplay Video Overlay Layer */}
          <video
            ref={videoRef}
            autoPlay
            muted={isMuted}
            loop
            playsInline
            aria-label={`${app.title} preview video`}
            onError={() => setVideoReady(false)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              videoReady && isPlaying ? 'opacity-90 mix-blend-screen' : 'opacity-0'
            }`}
          />
        </div>
      </div>

      {/* Mobile legibility scrim */}
      <div className="absolute inset-0 bg-[#0a0a0a]/55 lg:hidden" />

      {/* Full-width subtle readability & bottom fade (never scoped to inner box, so zero vertical line) */}
      <div
        className="hidden lg:block absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(10,10,10,0.72) 0%, rgba(10,10,10,0.42) 34%, rgba(10,10,10,0.08) 58%, rgba(10,10,10,0) 76%)',
        }}
      />
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/60 to-transparent" />

      {/* Subtle interactive media controls in bottom-right */}
      <div className="pointer-events-auto absolute bottom-6 right-4 sm:right-6 lg:right-10 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause hero preview' : 'Play hero preview'}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-sm transition-colors hover:border-white/60 hover:bg-black/80 cursor-pointer"
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        </button>
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute preview audio' : 'Mute preview audio'}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-sm transition-colors hover:border-white/60 hover:bg-black/80 cursor-pointer"
        >
          {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
        </button>
      </div>
    </div>
  );
}
