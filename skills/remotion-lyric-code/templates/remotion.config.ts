import { Config } from "@remotion/cli/config";

Config.setChromeMode("chrome-for-testing");
Config.setVideoImageFormat("png");
Config.setPixelFormat("yuv420p");
Config.setColorSpace("bt709");
Config.setX264Preset("slow");
Config.setVideoBitrate("16M");
Config.setEncodingMaxRate("24M");
Config.setEncodingBufferSize("32M");

Config.overrideFfmpegCommand(({ type, args }) => {
  if (type === "pre-stitcher") {
    return [
      ...args,
      "-g",
      "60",
      "-keyint_min",
      "60",
      "-sc_threshold",
      "0",
      "-tune",
      "animation",
      "-profile:v",
      "high",
      "-level",
      "4.2",
    ];
  }
  return args;
});
