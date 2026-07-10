import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('png'); // frames intermediários SEM PERDAS
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.setCrf(14);                 // acima de "visualmente sem perdas"
Config.setColorSpace('bt709');     // tag correta: sem cores lavadas nos players
Config.setX264Preset('slow');      // mais qualidade por bit
Config.setAudioBitrate('320k');    // AAC no teto
