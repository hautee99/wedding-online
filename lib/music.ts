import type { AudioTrack } from './types';

/** Giá trị `music` nghĩa là thiệp không phát nhạc. */
export const MUSIC_NONE = 'none';

/** Nhạc nền có sẵn; bài đầu tiên là nhạc mặc định khi thiệp chưa chọn bài. File nhỏ riêng để form sửa thiệp không phải tải cả defaultData. */
export const AUDIO_PLAYLIST: AudioTrack[] = [
  { title: 'A Thousand Years (Acoustic Strings)', src: '/assets/audio/wedding-melody-2.mp3' },
  { title: 'Until I Found You (Romantic Piano)', src: '/assets/audio/wedding-melody-1.mp3' },
  { title: 'Canon in D (Orchestral Wedding)', src: '/assets/audio/wedding-melody-3.mp3' },
];
