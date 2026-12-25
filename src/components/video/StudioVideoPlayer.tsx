'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Gauge, Play, RotateCcw, Video } from 'lucide-react';
import { resolveVideoSources } from '@/lib/media';

export interface TrackVideoItem {
  id: number | string;
  lesson_id: string | null;
  title: string;
  video_src: string;
  duration_label: string;
  sort_order: number;
}

interface StudioVideoPlayerProps {
  trackTitle: string;
  currentLessonId: string;
  videos: TrackVideoItem[];
  onNinetyPercentWatched?: () => void;
}

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

export function StudioVideoPlayer({
  trackTitle,
  currentLessonId,
  videos,
  onNinetyPercentWatched,
}: StudioVideoPlayerProps) {
  const initialIdx = useMemo(() => {
    const found = videos.findIndex((v) => v.lesson_id === currentLessonId);
    return found >= 0 ? found : 0;
  }, [videos, currentLessonId]);

  const [activeIdx, setActiveIdx] = useState(initialIdx);
  const [speed, setSpeed] = useState(1);
  const [resumedSec, setResumedSec] = useState<number | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const completedFiredRef = useRef(false);

  useEffect(() => {
    setActiveIdx(initialIdx);
    completedFiredRef.current = false;
  }, [initialIdx]);

  const activeVideo = videos[activeIdx] || null;
  const resolved = useMemo(
    () => (activeVideo ? resolveVideoSources(activeVideo.video_src) : null),
    [activeVideo]
  );

  // Apply playback speed & restore saved position on video switch
  useEffect(() => {
    const el = videoRef.current;
    if (!el || !activeVideo) return;
    setVideoError(null);
    setResumedSec(null);
    completedFiredRef.current = false;
    el.playbackRate = speed;

    const storageKey = `codearish_vpos_${activeVideo.id}`;
    const onLoaded = () => {
      el.playbackRate = speed;
      try {
        const saved = parseFloat(window.localStorage.getItem(storageKey) || '0');
        if (saved > 5 && el.duration && saved < el.duration - 8) {
          el.currentTime = saved;
          setResumedSec(Math.floor(saved));
        }
      } catch {
        // ignore storage errors
      }
    };

    const onTimeUpdate = () => {
      if (!el.duration) return;
      try {
        window.localStorage.setItem(storageKey, String(Math.floor(el.currentTime)));
      } catch {
        // ignore
      }
      if (!completedFiredRef.current && el.currentTime / el.duration >= 0.9) {
        completedFiredRef.current = true;
        onNinetyPercentWatched?.();
      }
    };

    el.addEventListener('loadedmetadata', onLoaded);
    el.addEventListener('timeupdate', onTimeUpdate);
    return () => {
      el.removeEventListener('loadedmetadata', onLoaded);
      el.removeEventListener('timeupdate', onTimeUpdate);
    };
  }, [activeVideo, speed, onNinetyPercentWatched]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = speed;
  }, [speed]);

  if (!activeVideo || !resolved) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 text-center">
        <Video className="mx-auto mb-2 h-8 w-8 text-[var(--ink-muted)]" />
        <div className="text-sm font-bold">لا توجد فيديوهات لهذا المسار بعد</div>
        <p className="mt-1 text-xs text-[var(--ink-muted)]">
          يمكن للمشرف إضافة عدد غير محدود من الفيديوهات من لوحة الإدارة.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]">
      {/* Studio Theater Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <Video className="h-4 w-4 shrink-0 text-[var(--accent)]" />
          <span className="truncate text-xs font-bold sm:text-sm">{activeVideo.title}</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Speed selector */}
          <div className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-1.5 py-0.5">
            <Gauge className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`font-mono-code rounded px-1.5 py-0.5 text-[11px] font-bold transition ${
                  speed === s
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>

          <span className="tnum rounded-md bg-[var(--accent-subtle)] px-2.5 py-1 text-[11px] font-extrabold text-[var(--accent)]">
            {videos.length} فيديو متاح
          </span>
        </div>
      </div>

      {/* Resumed indicator */}
      {resumedSec !== null && (
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--info-subtle)] px-4 py-1.5 text-xs text-[var(--info)]">
          <span>
            تم استئناف المشاهدة من الدقيقة {Math.floor(resumedSec / 60)}:
            {String(resumedSec % 60).padStart(2, '0')} تلقائياً
          </span>
          <button
            type="button"
            onClick={() => {
              if (videoRef.current) videoRef.current.currentTime = 0;
              setResumedSec(null);
            }}
            className="inline-flex items-center gap-1 font-bold hover:underline"
          >
            <RotateCcw className="h-3 w-3" />
            البدء من الأول
          </button>
        </div>
      )}

      {/* Dual-Format HTML5 Video Player */}
      <div className="relative bg-black">
        <video
          key={activeVideo.id}
          ref={videoRef}
          controls
          playsInline
          preload="metadata"
          poster={resolved.posterUrl || undefined}
          onError={() =>
            setVideoError('تعذّر تشغيل هذا الفيديو في المتصفح الحالي — تأكد من صيغة الملف أو اتصالك بالإنترنت.')
          }
          className="aspect-video w-full bg-black"
        >
          {resolved.webmUrl && <source src={resolved.webmUrl} type="video/webm" />}
          <source src={resolved.mp4Url} type="video/mp4" />
        </video>
      </div>

      {videoError && (
        <div className="m-3 rounded-lg border border-red-500/40 bg-[var(--danger-subtle)] px-3 py-2 text-xs font-semibold text-[var(--danger)]">
          {videoError}
        </div>
      )}

      {/* Unlimited Multi-Video Playlist Strip */}
      {videos.length > 1 && (
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 p-3.5">
          <div className="mb-2.5 flex items-center justify-between text-xs font-bold text-[var(--ink-secondary)]">
            <span>قائمة فيديوهات مسار {trackTitle}</span>
            <span className="tnum text-[var(--ink-muted)]">{videos.length} فيديوهات</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((vid, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`flex min-w-0 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-right text-xs transition ${
                    isActive
                      ? 'border-[var(--accent)] bg-[var(--accent-subtle)] font-bold text-[var(--ink-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <Play className="h-3 w-3 shrink-0 text-[var(--accent)]" />
                    <span className="truncate">{vid.title}</span>
                  </span>
                  <span className="font-mono-code tnum shrink-0 text-[11px] text-[var(--ink-muted)]">
                    {vid.duration_label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
