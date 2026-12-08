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
  langBadge: string;
  fileName: string;
  audioFile: string;
  durationInFrames: number;
  dropStartFrame: number;
  dropEndFrame: number;
  outroStartFrame: number;
  highlightWord: string;
}

export const SONG_META: SongMeta = {
  artist: "Ravyn Lenae",
  title: "Love Me Not",
  breadcrumb: "src > ravyn >",
  langBadge: "PY",
  fileName: "love_me_not.py",
  audioFile: "audio/love-me-not.m4a",
  durationInFrames: 1243,
  dropStartFrame: 1122,
  dropEndFrame: 1243,
  outroStartFrame: 1220,
  highlightWord: "oh..",
};

export const TOKEN_COLORS: Record<TokenType, string> = {
  keyword: "#C4B5FD",   // Lavender (with, as, for, in, if, and, else, return, yield, lambda)
  function: "#7DD3FC",  // Ice Blue (calls)
  string: "#FB7185",    // Muted Rose (strings & f-strings)
  variable: "#E2E8F0",  // Frost White (identifiers)
  operator: "#94A3B8",  // Slate (operators, punctuation, :=)
  comment: "#64748B",   // Dim Slate
  type: "#A5F3FC",      // Pale Cyan (annotations, special vars)
};

export const LYRIC_LINES: LyricLine[] = [
  // 1. Function call + keyword arguments + lambda
  {
    id: 1,
    startFrame: 0,
    endFrame: 108,
    tokens: [
      { text: "hold", type: "function" },
      { text: "(", type: "operator" },
      { text: "me", type: "variable" },
      { text: "=", type: "operator" },
      { text: '"tight"', type: "string" },
      { text: ", ", type: "operator" },
      { text: "then", type: "variable" },
      { text: "=", type: "operator" },
      { text: "lambda", type: "keyword" },
      { text: ": ", type: "operator" },
      { text: "let", type: "function" },
      { text: "(", type: "operator" },
      { text: "me", type: "variable" },
      { text: ", ", type: "operator" },
      { text: '"go"', type: "string" },
      { text: "))", type: "operator" },
    ],
    words: [
      { text: "hold", startFrame: 0, endFrame: 11 },
      { text: "(me=", startFrame: 11, endFrame: 21 },
      { text: '"tight", ', startFrame: 21, endFrame: 42 },
      { text: "then=lambda: ", startFrame: 42, endFrame: 56 },
      { text: "let(", startFrame: 56, endFrame: 78 },
      { text: "me, ", startFrame: 78, endFrame: 86 },
      { text: '"go"))', startFrame: 86, endFrame: 108 },
    ],
  },

  // 2. PEP 484 type annotation + walrus operator (:=)
  {
    id: 2,
    startFrame: 138,
    endFrame: 263,
    tokens: [
      { text: "you", type: "variable" },
      { text: ": ", type: "operator" },
      { text: "Gotta", type: "type" },
      { text: " = ", type: "operator" },
      { text: "say", type: "function" },
      { text: "(", type: "operator" },
      { text: "that", type: "variable" },
      { text: " := ", type: "operator" },
      { text: '"you\'re sorry"', type: "string" },
      { text: ")", type: "operator" },
    ],
    words: [
      { text: "you", startFrame: 138, endFrame: 152 },
      { text: ": Gotta", startFrame: 152, endFrame: 173 },
      { text: " = say", startFrame: 173, endFrame: 200 },
      { text: "(that := ", startFrame: 200, endFrame: 222 },
      { text: '"you\'re ', startFrame: 222, endFrame: 234 },
      { text: 'sorry")', startFrame: 234, endFrame: 263 },
    ],
  },

  // 3. Context manager (`with ... as ...:`) + dict subscript
  {
    id: 3,
    startFrame: 263,
    endFrame: 396,
    tokens: [
      { text: "with", type: "keyword" },
      { text: " ", type: "operator" },
      { text: "at", type: "function" },
      { text: "(", type: "operator" },
      { text: "the", type: "variable" },
      { text: "[", type: "operator" },
      { text: '"end"', type: "string" },
      { text: "]) ", type: "operator" },
      { text: "as", type: "keyword" },
      { text: " ", type: "operator" },
      { text: "of_the_night", type: "type" },
      { text: ":", type: "operator" },
    ],
    words: [
      { text: "with at", startFrame: 263, endFrame: 294 },
      { text: "(the", startFrame: 294, endFrame: 311 },
      { text: '["end"]) ', startFrame: 311, endFrame: 332 },
      { text: "as of_", startFrame: 332, endFrame: 349 },
      { text: "the_", startFrame: 349, endFrame: 359 },
      { text: "night:", startFrame: 359, endFrame: 396 },
    ],
  },

  // 4. Indented `for` loop + tuple unpacking
  {
    id: 4,
    startFrame: 396,
    endFrame: 515,
    tokens: [
      { text: "    ", type: "operator" },
      { text: "for", type: "keyword" },
      { text: " ", type: "operator" },
      { text: "wake", type: "variable" },
      { text: ", ", type: "operator" },
      { text: "up", type: "variable" },
      { text: " ", type: "operator" },
      { text: "in", type: "keyword" },
      { text: " ", type: "operator" },
      { text: "the", type: "function" },
      { text: "(", type: "operator" },
      { text: '"morning"', type: "string" },
      { text: "):", type: "operator" },
    ],
    words: [
      { text: "    for ", startFrame: 396, endFrame: 404 },
      { text: "wake, ", startFrame: 404, endFrame: 436 },
      { text: "up ", startFrame: 436, endFrame: 455 },
      { text: "in ", startFrame: 455, endFrame: 469 },
      { text: "the", startFrame: 469, endFrame: 482 },
      { text: '("morning"):', startFrame: 482, endFrame: 515 },
    ],
  },

  // 5. Double-indented `return` dict literal
  {
    id: 5,
    startFrame: 515,
    endFrame: 618,
    tokens: [
      { text: "        ", type: "operator" },
      { text: "return", type: "keyword" },
      { text: " {", type: "operator" },
      { text: '"everything\'s"', type: "type" },
      { text: ": ", type: "operator" },
      { text: '"alright"', type: "string" },
      { text: "}", type: "operator" },
    ],
    words: [
      { text: "        return ", startFrame: 515, endFrame: 526 },
      { text: '{"everything\'s": ', startFrame: 526, endFrame: 589 },
      { text: '"alright"}', startFrame: 589, endFrame: 618 },
    ],
    pillAt: {
      start: 595,
      end: 642,
      text: "✓ alright",
    },
  },

  // 6. `if ... in [...] and ...:` list membership
  {
    id: 6,
    startFrame: 648,
    endFrame: 766,
    tokens: [
      { text: "if", type: "keyword" },
      { text: " ", type: "operator" },
      { text: "at", type: "variable" },
      { text: " ", type: "operator" },
      { text: "in", type: "keyword" },
      { text: " [", type: "operator" },
      { text: "the", type: "variable" },
      { text: ", ", type: "operator" },
      { text: '"end"', type: "string" },
      { text: "] ", type: "operator" },
      { text: "and", type: "keyword" },
      { text: " ", type: "operator" },
      { text: "of", type: "function" },
      { text: "(", type: "operator" },
      { text: "the", type: "variable" },
      { text: ".", type: "operator" },
      { text: "story", type: "type" },
      { text: "):", type: "operator" },
    ],
    words: [
      { text: "if at", startFrame: 648, endFrame: 672 },
      { text: " in [the, ", startFrame: 672, endFrame: 689 },
      { text: '"end"] ', startFrame: 689, endFrame: 709 },
      { text: "and of", startFrame: 709, endFrame: 726 },
      { text: "(the.", startFrame: 726, endFrame: 736 },
      { text: "story):", startFrame: 736, endFrame: 766 },
    ],
  },

  // 7. Indented generator `yield` + f-string interpolation
  {
    id: 7,
    startFrame: 766,
    endFrame: 887,
    tokens: [
      { text: "    ", type: "operator" },
      { text: "yield", type: "keyword" },
      { text: " ", type: "operator" },
      { text: 'f"you\'re ', type: "string" },
      { text: "{", type: "operator" },
      { text: "holdin", type: "function" },
      { text: "(", type: "operator" },
      { text: "me", type: "variable" },
      { text: ", ", type: "operator" },
      { text: "'tight'", type: "string" },
      { text: ")}", type: "operator" },
      { text: '"', type: "string" },
    ],
    words: [
      { text: "    yield ", startFrame: 766, endFrame: 778 },
      { text: 'f"you\'re ', startFrame: 778, endFrame: 820 },
      { text: "{holdin", startFrame: 820, endFrame: 841 },
      { text: "(me, ", startFrame: 841, endFrame: 862 },
      { text: "'tight')}\"", startFrame: 862, endFrame: 887 },
    ],
  },

  // 8. Tuple unpacking + list comprehension
  {
    id: 8,
    startFrame: 906,
    endFrame: 1020,
    tokens: [
      { text: "I", type: "variable" },
      { text: ", ", type: "operator" },
      { text: "dont", type: "variable" },
      { text: " = [", type: "operator" },
      { text: "need", type: "function" },
      { text: " ", type: "operator" },
      { text: "for", type: "keyword" },
      { text: " ", type: "operator" },
      { text: "to", type: "variable" },
      { text: " ", type: "operator" },
      { text: "in", type: "keyword" },
      { text: " [", type: "operator" },
      { text: '"worry"', type: "string" },
      { text: "]]", type: "operator" },
    ],
    words: [
      { text: "I, ", startFrame: 906, endFrame: 941 },
      { text: "dont = [", startFrame: 941, endFrame: 966 },
      { text: "need ", startFrame: 966, endFrame: 976 },
      { text: "for to in ", startFrame: 976, endFrame: 989 },
      { text: '["worry"]]', startFrame: 989, endFrame: 1020 },
    ],
  },

  // 9. Inline ternary (`x if y else z`) + dict lookup
  {
    id: 9,
    startFrame: 1020,
    endFrame: 1116,
    tokens: [
      { text: "am", type: "variable" },
      { text: "_", type: "operator" },
      { text: "I", type: "type" },
      { text: " = ", type: "operator" },
      { text: "out", type: "function" },
      { text: " ", type: "operator" },
      { text: "if", type: "keyword" },
      { text: " ", type: "operator" },
      { text: "of", type: "variable" },
      { text: " ", type: "operator" },
      { text: "else", type: "keyword" },
      { text: " ", type: "operator" },
      { text: "my", type: "variable" },
      { text: "[", type: "operator" },
      { text: '"mind?"', type: "string" },
      { text: "]", type: "operator" },
    ],
    words: [
      { text: "am", startFrame: 1020, endFrame: 1036 },
      { text: "_I", startFrame: 1036, endFrame: 1050 },
      { text: " = out", startFrame: 1050, endFrame: 1068 },
      { text: " if of", startFrame: 1068, endFrame: 1082 },
      { text: " else my", startFrame: 1082, endFrame: 1096 },
      { text: '["mind?"]', startFrame: 1096, endFrame: 1116 },
    ],
  },

  // 10. Bare tuple `return` (drop finale)
  {
    id: 10,
    startFrame: 1122,
    endFrame: 1236,
    tokens: [
      { text: "return", type: "keyword" },
      { text: " ", type: "operator" },
      { text: '"and"', type: "string" },
      { text: ", ", type: "operator" },
      { text: '"oh.."', type: "string", highlight: true },
    ],
    words: [
      { text: "return ", startFrame: 1122, endFrame: 1128 },
      { text: '"and", ', startFrame: 1128, endFrame: 1142 },
      { text: '"oh.."', startFrame: 1142, endFrame: 1236 },
    ],
    intellisenseAt: {
      start: 1148,
      end: 1232,
      label: 'love_me_not(state: str = "oh..") -> Never',
      detail: "Ravyn Lenae — out of my mind?",
    },
    pillAt: {
      start: 1164,
      end: 1238,
      text: "♥ love me not",
    },
  },
];
