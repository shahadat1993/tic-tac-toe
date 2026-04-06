import React, { createContext, useContext, useState } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ttt_dark') ?? 'true'); } catch { return true; }
  });

  const toggle = () => setDark(d => {
    const next = !d;
    localStorage.setItem('ttt_dark', JSON.stringify(next));
    return next;
  });

  return <ThemeContext.Provider value={{ dark, toggle }}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
