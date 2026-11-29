import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { LiveDataContext } from './LiveDataContext';
import { fetchLiveData } from './liveDataService';
import { EMPTY_LIVE_DATA } from './liveDataSchema';
import type { LiveData } from './liveDataSchema';

type LiveDataProviderProps = {
  children: ReactNode;
};

/** Pide los datos en vivo UNA vez para toda la página (encabezado, asistente…). */
const LiveDataProvider = ({ children }: LiveDataProviderProps) => {
  const [liveData, setLiveData] = useState<LiveData>(EMPTY_LIVE_DATA);

  useEffect(() => {
    const controller = new AbortController();

    const loadLiveData = async () => {
      try {
        setLiveData(await fetchLiveData(controller.signal));
      } catch {
        // Son un extra: si no llegan (sin conexión, servidor caído), la página se muestra sin ellos.
      }
    };

    void loadLiveData();

    return () => controller.abort();
  }, []);

  return <LiveDataContext value={liveData}>{children}</LiveDataContext>;
};

export default LiveDataProvider;
