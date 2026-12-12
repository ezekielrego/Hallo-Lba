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
 * - High-priority poster <img> always present immediately (fast LCP, zero broken frames)
 * - Idle-deferred, viewport-aware <video> layer (uses `app.previewVideoUrl` or light
 *   320x180 atmospheric canvas stream that auto-pauses when offscreen/hidden)
 * - Graceful mute/unmute & play/pause controls
 */
export function HeroMedia({ app, activeColor }: HeroMediaProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isVisible, setIsVisible] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [app.id]);

  // Pause background animation when hero scrolls offscreen or tab is hidden
  useEffect(() => {
    const node = containerRef.current;
    const onVisibilityChange = () => {
      setIsVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    let observer: IntersectionObserver | null = null;
    if (node && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            setIsVisible(entry.isIntersecting && !document.hidden);
          }
        },
        { threshold: 0.05 }
      );
      observer.observe(node);
    }

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      observer?.disconnect();
    };
  }, []);

  // Procedural ambient video stream + real previewVideoUrl support (deferred past LCP)
  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (app.previewVideoUrl) {
      video.srcObject = null;
      video.src = app.previewVideoUrl;
      video.muted = isMuted;
      if (isPlaying && isVisible && !prefersReducedMotion) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
      return;
    }

    if (prefersReducedMotion || !isPlaying || !isVisible || typeof canvas.captureStream !== 'function') {
      return;
    }

    let rafId = 0;
    let cancelled = false;
    let idleTimer: number | null = null;
    let idleCallbackId: number | null = null;

    const startAmbientStream = () => {
      if (cancelled) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const { r, g, b } = hexToRgb(activeColor);
      const particles = Array.from({ length: 18 }, (_, idx) => ({
        x: (idx * 53) % canvas.width,
        y: (idx * 37) % canvas.height,
        speed: 0.35 + (idx % 4) * 0.2,
        radius: 1.2 + (idx % 3) * 0.8,
        alpha: 0.24 + (idx % 4) * 0.12,
      }));

      let tick = 0;
      const drawFrame = () => {
        if (cancelled) return;
        tick += 0.02;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const cx = canvas.width * (0.58 + Math.sin(tick * 0.6) * 0.08);
        const cy = canvas.height * (0.42 + Math.cos(tick * 0.5) * 0.06);
        const grad = ctx.createRadialGradient(cx, cy, 6, cx, cy, canvas.width * 0.52);
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.26)`);
        grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, 0.08)`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (app.motionTheme === 'audio-spectrum') {
          for (let i = 0; i < 18; i++) {
            const barH = 12 + Math.sin(tick * 2.8 + i * 0.65) * 11;
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.28)`;
            ctx.fillRect(70 + i * 11, canvas.height * 0.66 - barH, 5, barH * 2);
          }
        } else {
          for (const p of particles) {
            p.y -= p.speed;
            if (p.y < -6) p.y = canvas.height + 6;
            ctx.beginPath();
            ctx.arc(p.x + Math.sin(tick + p.y * 0.03) * 5, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${Math.min(255, r + 60)}, ${Math.min(255, g + 60)}, ${Math.min(255, b + 60)}, ${p.alpha})`;
            ctx.fill();
          }
        }

        rafId = requestAnimationFrame(drawFrame);
      };

      drawFrame();

      try {
        const stream = canvas.captureStream(20);
        video.src = '';
        video.srcObject = stream;
        video.muted = isMuted;
        video
          .play()
          .then(() => {
            if (!cancelled) setVideoReady(true);
          })
          .catch(() => {
            if (!cancelled) setVideoReady(false);
          });
      } catch {
        setVideoReady(false);
      }
    };

    const winWithIdle = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof winWithIdle.requestIdleCallback === 'function') {
      idleCallbackId = winWithIdle.requestIdleCallback(startAmbientStream, { timeout: 300 });
    } else {
      idleTimer = window.setTimeout(startAmbientStream, 180);
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      if (idleCallbackId !== null && typeof winWithIdle.cancelIdleCallback === 'function') {
        winWithIdle.cancelIdleCallback(idleCallbackId);
      }
    };
  }, [app.id, app.previewVideoUrl, app.motionTheme, activeColor, isPlaying, isVisible, isMuted]);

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
    <div ref={containerRef} className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Lightweight offscreen synthesis canvas (320x180) */}
      <canvas
        ref={canvasRef}
        width={320}
        height={180}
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
              fetchPriority="high"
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

      {/* Full-width subtle readability & bottom fade */}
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
