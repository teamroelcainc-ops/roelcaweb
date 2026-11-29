import { useEffect, useState } from 'react';
import { useLiveData } from '../../../shared/liveData/LiveDataContext';
import { FACTS } from '../facts';
import type { Fact } from '../facts';
import { pickFact } from '../utils/pickFact';

const ROTATION_MILLISECONDS = 10_000;

/**
 * El «¿Sabías que…?» del asistente: uno nuevo cada vez que se abre y otro cada 10 segundos mientras siga
 * abierto. Cerrado, no gasta nada.
 */
export const useRotatingFact = (isActive: boolean): Fact | null => {
  const liveData = useLiveData();
  const [fact, setFact] = useState<Fact | null>(FACTS[0] ?? null);

  useEffect(() => {
    if (!isActive) return;

    const showNextFact = () => {
      setFact((previous) => pickFact({ liveData, today: new Date(), previous, random: Math.random }));
    };

    // Al abrir se cambia enseguida; el 0 lo saca del efecto para no repintar dos veces seguidas.
    const firstChange = window.setTimeout(showNextFact, 0);
    const rotation = window.setInterval(showNextFact, ROTATION_MILLISECONDS);

    return () => {
      window.clearTimeout(firstChange);
      window.clearInterval(rotation);
    };
  }, [isActive, liveData]);

  return fact;
};
