import { Composition } from 'remotion';
import { Cena1_CentroDeComando } from './Cena1';
import { Cena2_Financeiro } from './Cena2';
import { Cena3_Excelencia } from './Cena3';
import { Cena4_TemMuitoMais } from './cena4';
import { ThumbLinkedIn } from './Thumb';
import { Master } from './Master';
import React from 'react';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Master"
        component={Master}
        durationInFrames={2654}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Cena1"
        component={Cena1_CentroDeComando}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Cena2"
        component={Cena2_Financeiro}
        durationInFrames={425}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Cena3"
        component={Cena3_Excelencia}
        durationInFrames={931}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Cena4"
        component={Cena4_TemMuitoMais}
        durationInFrames={980}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Thumb"
        component={ThumbLinkedIn}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
