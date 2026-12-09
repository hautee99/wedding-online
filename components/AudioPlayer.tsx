'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { AUDIO_PLAYLIST } from '@/lib/defaultData';
import { AudioTrack } from '@/lib/types';
import { keepClip, parseClip } from '@/lib/musicClip';

interface AudioPlayerProps {
  playlist?: AudioTrack[];
  /** Tự phát khi khách mở thiệp (thiệp có nhạc riêng do cô dâu chú rể chọn). */
  autoplayOnOpen?: boolean;
}

export default function AudioPlayer({ playlist = AUDIO_PLAYLIST, autoplayOnOpen = false }: AudioPlayerProps) {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  // Thanh nhạc chỉ hiện sau khi khách bấm "Mở thiệp"
  const [unlocked, setUnlocked] = useState(false);
  const keepPlaying = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = playlist[currentTrackIndex] || playlist[0];

  const playAudio = useCallback(() => {
    if (!audioRef.current) return;
    audioRef.current
      .play()
      .catch((err) => {
        console.warn('Audio play restricted by browser policy:', err);
      });
  }, []);

  const pauseAudio = useCallback(() => {
    if (!audioRef.current) return;
    audioRef.current.pause();
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pauseAudio();
    } else {
      playAudio();
    }
  }, [isPlaying, playAudio, pauseAudio]);

  const changeTrack = useCallback((step: number) => {
    const audio = audioRef.current;
    keepPlaying.current = !!audio && (!audio.paused || audio.ended);
    if (playlist.length === 1 && audio) {
      audio.currentTime = 0;
      if (keepPlaying.current) audio.play().catch(() => {});
      return;
    }
    setCurrentTrackIndex((prev) => (prev + step + playlist.length) % playlist.length);
  }, [playlist.length]);

  const nextTrack = useCallback(() => changeTrack(1), [changeTrack]);

  const prevTrack = useCallback(() => changeTrack(-1), [changeTrack]);

  // Handle external play requests (e.g. envelope opened or top toolbar button clicked)
  useEffect(() => {
    const handleTriggerAudio = (e: Event) => {
      e.preventDefault(); // báo cho thiệp biết trang đã có trình phát, khỏi bật nhạc riêng
      setUnlocked(true);
      playAudio();
    };
    const handleToggleAudio = () => {
      togglePlay();
    };

    window.addEventListener('wedding:play-audio', handleTriggerAudio);
    window.addEventListener('wedding:toggle-audio', handleToggleAudio);

    return () => {
      window.removeEventListener('wedding:play-audio', handleTriggerAudio);
      window.removeEventListener('wedding:toggle-audio', handleToggleAudio);
    };
  }, [playAudio, togglePlay]);

  // Mẫu thiệp chung không tự gọi nhạc: khi khách mở bìa thì bật như bấm nút phát
  useEffect(() => {
    if (!autoplayOnOpen) return;
    const onOpened = () => window.dispatchEvent(new CustomEvent('wedding:play-audio', { cancelable: true }));
    window.addEventListener('wedding:opened', onOpened);
    return () => window.removeEventListener('wedding:opened', onOpened);
  }, [autoplayOnOpen]);

  // Bài có chọn đoạn yêu thích (link có đuôi #t=bắt đầu,kết thúc): chỉ phát và lặp đoạn đó
  const clip = parseClip(currentTrack.src);
  useEffect(() => {
    const a = audioRef.current;
    return a ? keepClip(a, parseClip(currentTrack.src)) : undefined;
  }, [currentTrack.src]);

  // Đổi bài khi đang phát thì phát tiếp bài mới
  useEffect(() => {
    if (!keepPlaying.current) return;
    keepPlaying.current = false;
    audioRef.current?.play().catch(() => {});
  }, [currentTrack.src]);

  return (
    <>
      <audio
        ref={audioRef}
        src={clip.src}
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={nextTrack}
        style={{ display: 'none' }}
      />

      {unlocked && <aside className="music-dock" id="music-dock" aria-label="Bộ phát nhạc nền đám cưới">
        <div
          className={`vinyl-disc ${isPlaying ? 'spinning' : ''}`}
          onClick={togglePlay}
          title={isPlaying ? 'Dừng phát nhạc' : 'Bật phát nhạc'}
          role="button"
          aria-label={isPlaying ? 'Dừng phát nhạc' : 'Bật phát nhạc'}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              togglePlay();
            }
          }}
        >
          <i className="fa-solid fa-compact-disc" />
        </div>

        <div className="dock-info">
          <div className="dock-song-title">{currentTrack.title}</div>
        </div>

        <div className="dock-controls">
          <button
            type="button"
            className="dock-ctrl-btn"
            onClick={prevTrack}
            title="Bài trước"
            aria-label="Bài trước"
          >
            <i className="fa-solid fa-backward-step" />
          </button>
          <button
            type="button"
            className="dock-ctrl-btn"
            onClick={togglePlay}
            title={isPlaying ? 'Dừng nhạc' : 'Phát nhạc'}
            aria-label={isPlaying ? 'Dừng nhạc' : 'Phát nhạc'}
          >
            <i className={isPlaying ? 'fa-solid fa-pause' : 'fa-solid fa-play'} />
          </button>
          <button
            type="button"
            className="dock-ctrl-btn"
            onClick={nextTrack}
            title="Bài tiếp theo"
            aria-label="Bài tiếp theo"
          >
            <i className="fa-solid fa-forward-step" />
          </button>
        </div>
      </aside>}
    </>
  );
}
