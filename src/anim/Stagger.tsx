import React from 'react';
import { FadeUp } from './FadeUp';
import { STAGGER } from '../design/motion';

/* Envolve uma lista; cada filho entra defasado por `step` frames.
   Entradas simultâneas parecem baratas; escalonadas parecem desenhadas.
   Adaptado de digbenjamins/remotion-animation. */
export const Stagger: React.FC<{
  children: React.ReactNode;
  delay?: number;
  step?: number;
  distance?: number;
}> = ({ children, delay = 0, step = STAGGER.base, distance = 40 }) => {
  return (
    <>
      {React.Children.map(children, (c, i) => (
        <FadeUp delay={delay + i * step} distance={distance}>
          {c}
        </FadeUp>
      ))}
    </>
  );
};
