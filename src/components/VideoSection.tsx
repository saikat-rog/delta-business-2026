import React, { useEffect, useState } from 'react';
import { getPublicVideoSettings } from '../api/client';

type VideoSource = { type: 'embed' | 'file'; url: string };

function getVideoSource(rawUrl: string): VideoSource | null {
  try {
    const url = new URL(rawUrl);
    if (!['http:', 'https:'].includes(url.protocol)) return null;

    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0];
      return id ? { type: 'embed', url: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` } : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const pathParts = url.pathname.split('/').filter(Boolean);
      const id = url.searchParams.get('v') || (['embed', 'shorts', 'live'].includes(pathParts[0]) ? pathParts[1] : '');
      return id ? { type: 'embed', url: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` } : null;
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const id = url.pathname.split('/').filter(Boolean).find((part) => /^\d+$/.test(part));
      return id ? { type: 'embed', url: `https://player.vimeo.com/video/${id}` } : null;
    }
    return { type: 'file', url: url.toString() };
  } catch {
    return null;
  }
}

export const VideoSection: React.FC = () => {
  const [videoUrl, setVideoUrl] = useState('');

  useEffect(() => {
    let active = true;
    getPublicVideoSettings().then((result) => {
      if (active && result.success) setVideoUrl(result.video_url.trim());
    });
    return () => { active = false; };
  }, []);

  const source = getVideoSource(videoUrl);
  if (!source) return null;

  return (
    <section className="site-container my-10 md:my-16" aria-labelledby="video-section-title">
      <div className="mb-5 text-center">
        <p className="text-[1.3rem] font-bold uppercase tracking-[0.16em] text-[#0445DA]">See Smart Driver in action</p>
        <h2 id="video-section-title" className="mt-1 text-[2.8rem] font-black tracking-tight text-gray-950 md:text-[3.6rem]">Drive. Earn. Grow.</h2>
      </div>
      <div className="mx-auto aspect-video max-w-[1120px] overflow-hidden rounded-2xl border border-gray-200 bg-black shadow-xl md:rounded-3xl">
        {source.type === 'embed' ? (
          <iframe
            src={source.url}
            title="Smart Driver video"
            className="h-full w-full"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <video src={source.url} className="h-full w-full object-contain" controls playsInline preload="metadata">
            Your browser does not support embedded videos.
          </video>
        )}
      </div>
    </section>
  );
};
