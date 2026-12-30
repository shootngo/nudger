import { createContext, MutableRefObject, ReactNode, useCallback, useContext, useEffect, useRef } from 'react';

type BackFn = () => boolean;

type BackApi = {
  setHandler: (handler: BackFn | null) => void;
};

const BackContext = createContext<BackApi | null>(null);

export function BackProvider({ children, handlerRef }: { children: ReactNode; handlerRef: MutableRefObject<BackFn | null> }) {
  const setHandler = useCallback((handler: BackFn | null) => {
    handlerRef.current = handler;
  }, [handlerRef]);

  return <BackContext.Provider value={{ setHandler }}>{children}</BackContext.Provider>;
}

/** Register an inner back step, such as closing a sheet or leaving a trail mode. */
export function useBackStep(active: boolean, onBack: () => void) {
  const api = useContext(BackContext);
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;

  useEffect(() => {
    if (!api) return;
    if (!active) {
      api.setHandler(null);
      return;
    }
    api.setHandler(() => {
      onBackRef.current();
      return true;
    });
    return () => api.setHandler(null);
  }, [active, api]);
}
