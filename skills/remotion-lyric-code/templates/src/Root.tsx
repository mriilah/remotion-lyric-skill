import React from "react";
import { Composition } from "remotion";
import { LyricVideo } from "./LyricVideo";
import { SONG_META } from "./lyricsData";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="LyricVideo"
      component={LyricVideo}
      durationInFrames={SONG_META.durationInFrames}
      fps={60}
      width={1080}
      height={1920}
    />
  );
};
