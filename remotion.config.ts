import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);        // frames intermediários quase sem perdas
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.setCrf(16);                // < 18 = visualmente sem perdas
Config.setAudioBitrate('320k');   // AAC no teto de qualidade
