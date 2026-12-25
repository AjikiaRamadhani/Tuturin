import { createContext, useContext } from 'react';

export const TuturinContext = createContext(null);

export function useTuturin() {
  const context = useContext(TuturinContext);
  if (!context) throw new Error('useTuturin harus digunakan di dalam TuturinProvider.');
  return context;
}
