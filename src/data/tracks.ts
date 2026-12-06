export interface Track {
  title: string;
  artist: string;
  /** URL — can be a local /sounds/*.mp3 file or an external stream */
  src: string;
  cover?: string;
}

/**
 * Lo-fi radio tracks.
 * Replace these URLs with your own royalty-free lo-fi tracks or
 * point to files in public/sounds/.
 *
 * The placeholder URLs below are from free-to-use lo-fi streams.
 * If they expire, swap them for local files.
 */
export const tracks: Track[] = [
  {
    title: "Rainy Café",
    artist: "Lo-fi Beats",
    src: "https://cdn.pixabay.com/audio/2024/11/14/audio_3772029e4f.mp3",
    cover: "🎵",
  },
  {
    title: "Midnight Study",
    artist: "Chill Vibes",
    src: "https://cdn.pixabay.com/audio/2024/09/10/audio_6e4e1d9da8.mp3",
    cover: "🌙",
  },
  {
    title: "Ocean Breeze",
    artist: "Ambient Waves",
    src: "https://cdn.pixabay.com/audio/2025/01/10/audio_5765b66743.mp3",
    cover: "🌊",
  },
  {
    title: "Warm Fireplace",
    artist: "Cozy Sounds",
    src: "https://cdn.pixabay.com/audio/2024/12/06/audio_467cda3e45.mp3",
    cover: "🔥",
  },
];
