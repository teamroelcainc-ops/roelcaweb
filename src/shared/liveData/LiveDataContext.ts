import { createContext, useContext } from 'react';
import { EMPTY_LIVE_DATA } from './liveDataSchema';
import type { LiveData } from './liveDataSchema';

/** Sin proveedor, o mientras no llegan, los datos están vacíos: quien los usa simplemente no los pinta. */
export const LiveDataContext = createContext<LiveData>(EMPTY_LIVE_DATA);

export const useLiveData = (): LiveData => useContext(LiveDataContext);
