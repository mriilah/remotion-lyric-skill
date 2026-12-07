export type TokenType =
  | "keyword"
  | "function"
  | "string"
  | "variable"
  | "operator"
  | "comment"
  | "type";

export interface CodeToken {
  text: string;
  type: TokenType;
  highlight?: boolean;
}

export interface VocalWord {
  text: string;
  startFrame: number;
  endFrame: number;
}

export interface LyricLine {
  id: number;
  startFrame: number;
  endFrame: number;
  tokens: CodeToken[];
  words: VocalWord[];
  intellisenseAt?: { start: number; end: number; label: string; detail: string };
  pillAt?: { start: number; end: number; text: string };
}

export interface SongMeta {
  artist: string;
  title: string;
  breadcrumb: string;
  fileName: string;
  audioFile: string;
  durationInFrames: number;
  dropStartFrame: number;
  dropEndFrame: number;
  outroStartFrame: number;
  highlightWord: string;
}

export const SONG_META: SongMeta = {
  artist: "JVKE",
  title: "her",
  breadcrumb: "src > jvke >",
  fileName: "her.ts",
  audioFile: "audio/her.m4a",
  durationInFrames: 1276,
  dropStartFrame: 800,
  dropEndFrame: 1030,
  outroStartFrame: 1225,
  highlightWord: "her",
};

export const TOKEN_COLORS: Record<TokenType, string> = {
  keyword: "#C4B5FD",   // Lavender
  function: "#7DD3FC",  // Ice Blue
  string: "#FB7185",    // Muted Rose
  variable: "#E2E8F0",  // Frost White
  operator: "#94A3B8",  // Slate
  comment: "#64748B",   // Dim Slate
  type: "#A5F3FC",      // Pale Cyan
};

export const LYRIC_LINES: LyricLine[] = [
  {
    id: 1,
    startFrame: 20,
    endFrame: 144,
    tokens: [
      { text: "with", type: "keyword" },
      { text: "(", type: "operator" },
      { text: "you", type: "variable" },
      { text: ", () => ", type: "operator" },
      { text: "I'm", type: "type" },
      { text: ".", type: "operator" },
      { text: "alive", type: "function" },
      { text: ");", type: "operator" },
    ],
    words: [
      { text: "with", startFrame: 20, endFrame: 40 },
      { text: "(you", startFrame: 42, endFrame: 78 },
      { text: ", () => ", startFrame: 80, endFrame: 92 },
      { text: "I'm", startFrame: 94, endFrame: 118 },
      { text: ".alive);", startFrame: 120, endFrame: 144 },
    ],
  },
  {
    id: 2,
    startFrame: 155,
    endFrame: 360,
    tokens: [
      { text: "fell", type: "function" },
      { text: ".", type: "operator" },
      { text: "in", type: "keyword" },
      { text: "(", type: "operator" },
      { text: "love", type: "string" },
      { text: ").", type: "operator" },
      { text: "but", type: "keyword" },
      { text: "(", type: "operator" },
      { text: "it", type: "variable" },
      { text: ".", type: "operator" },
      { text: "left", type: "function" },
      { text: ".", type: "operator" },
      { text: "me", type: "variable" },
      { text: ".", type: "operator" },
      { text: "lonely", type: "type" },
      { text: ");", type: "operator" },
    ],
    words: [
      { text: "fell", startFrame: 155, endFrame: 195 },
      { text: ".in", startFrame: 198, endFrame: 220 },
      { text: "(love).", startFrame: 222, endFrame: 248 },
      { text: "but", startFrame: 250, endFrame: 270 },
      { text: "(it.", startFrame: 272, endFrame: 288 },
      { text: "left.", startFrame: 290, endFrame: 306 },
      { text: "me.", startFrame: 308, endFrame: 324 },
      { text: "lonely);", startFrame: 326, endFrame: 360 },
    ],
  },
  {
    id: 3,
    startFrame: 388,
    endFrame: 572,
    tokens: [
      { text: "tried", type: "function" },
      { text: ".", type: "operator" },
      { text: "to", type: "keyword" },
      { text: "(", type: "operator" },
      { text: "trust", type: "variable" },
      { text: ").", type: "operator" },
      { text: "but", type: "keyword" },
      { text: "(", type: "operator" },
      { text: "it", type: "variable" },
      { text: ".", type: "operator" },
      { text: "burned", type: "function" },
      { text: ".", type: "operator" },
      { text: "me", type: "variable" },
      { text: ".", type: "operator" },
      { text: "slowly", type: "string" },
      { text: ");", type: "operator" },
    ],
    words: [
      { text: "tried", startFrame: 388, endFrame: 406 },
      { text: ".to", startFrame: 408, endFrame: 422 },
      { text: "(trust).", startFrame: 424, endFrame: 445 },
      { text: "but", startFrame: 448, endFrame: 470 },
      { text: "(it.", startFrame: 472, endFrame: 488 },
      { text: "burned.", startFrame: 490, endFrame: 514 },
      { text: "me.", startFrame: 516, endFrame: 528 },
      { text: "slowly);", startFrame: 530, endFrame: 572 },
    ],
  },
  {
    id: 4,
    startFrame: 624,
    endFrame: 800,
    tokens: [
      { text: "I", type: "variable" },
      { text: " (", type: "operator" },
      { text: "didn't", type: "keyword" },
      { text: ".", type: "operator" },
      { text: "know", type: "function" },
      { text: "(", type: "operator" },
      { text: "what", type: "variable" },
      { text: ".", type: "operator" },
      { text: "I", type: "type" },
      { text: ".", type: "operator" },
      { text: "Was", type: "keyword" },
      { text: "(", type: "operator" },
      { text: "looking", type: "function" },
      { text: ".", type: "operator" },
      { text: "for", type: "variable" },
      { text: ")))", type: "operator" },
    ],
    words: [
      { text: "I (", startFrame: 624, endFrame: 638 },
      { text: "didn't.", startFrame: 640, endFrame: 666 },
      { text: "know", startFrame: 668, endFrame: 692 },
      { text: "(what.", startFrame: 694, endFrame: 716 },
      { text: "I.", startFrame: 718, endFrame: 730 },
      { text: "Was", startFrame: 732, endFrame: 744 },
      { text: "(looking.", startFrame: 746, endFrame: 772 },
      { text: "for)))", startFrame: 774, endFrame: 800 },
    ],
  },
  {
    id: 5,
    startFrame: 822,
    endFrame: 1000,
    tokens: [
      { text: "'til", type: "keyword" },
      { text: ".", type: "operator" },
      { text: "I", type: "variable" },
      { text: ".", type: "operator" },
      { text: "found", type: "function" },
      { text: "(", type: "operator" },
      { text: '"her"', type: "string", highlight: true },
      { text: ");", type: "operator" },
    ],
    words: [
      { text: "'til.", startFrame: 822, endFrame: 846 },
      { text: "I.", startFrame: 848, endFrame: 868 },
      { text: "found", startFrame: 870, endFrame: 904 },
      { text: '("her");', startFrame: 908, endFrame: 998 },
    ],
    intellisenseAt: {
      start: 920,
      end: 1005,
      label: 'found(soul: "her")',
      detail: "Promise<Forever> — 'til I found her",
    },
  },
  {
    id: 6,
    startFrame: 1060,
    endFrame: 1224,
    tokens: [
      { text: "return ", type: "keyword" },
      { text: "'til", type: "keyword" },
      { text: ".", type: "operator" },
      { text: "I", type: "variable" },
      { text: ".", type: "operator" },
      { text: "found", type: "function" },
      { text: "(", type: "operator" },
      { text: '"her"', type: "string", highlight: true },
      { text: ");", type: "operator" },
    ],
    words: [
      { text: "return ", startFrame: 1060, endFrame: 1078 },
      { text: "'til.", startFrame: 1080, endFrame: 1108 },
      { text: "I.", startFrame: 1110, endFrame: 1126 },
      { text: "found", startFrame: 1128, endFrame: 1160 },
      { text: '("her");', startFrame: 1164, endFrame: 1224 },
    ],
    pillAt: {
      start: 1164,
      end: 1248,
      text: "♥ her",
    },
  },
];
