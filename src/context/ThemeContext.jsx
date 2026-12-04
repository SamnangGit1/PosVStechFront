import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
    const [isDark, setIsDark] = useState(() => {
        const saved = localStorage.getItem('theme');
        if (saved) return saved === 'dark';
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    });

    useEffect(() => {
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        document.body.classList.toggle('dark-theme', isDark);
        document.body.classList.toggle('light-theme', !isDark);
        document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    }, [isDark]);

    const toggleTheme = () => setIsDark(prev => !prev);

    const DARK = {
        bg: '#0f172a', surface: '#1e293b', card: '#334155', border: '#475569',
        accent: '#3b82f6', green: '#22c55e', red: '#ef4444', orange: '#f59e0b',
        text: '#f8fafc', textMuted: '#94a3b8', shadow: 'rgba(0,0,0,0.5)'
    };
    
    const LIGHT = {
        bg: '#f1f5f9', surface: '#ffffff', card: '#f8fafc', border: '#e2e8f0',
        accent: '#2563eb', green: '#16a34a', red: '#dc2626', orange: '#d97706',
        text: '#0f172a', textMuted: '#64748b', shadow: 'rgba(15,23,42,0.08)'
    };

    const theme = isDark ? DARK : LIGHT;

    return (
        <ThemeContext.Provider value={{ isDark, toggleTheme, theme }}>
            {children}
        </ThemeContext.Provider>
    );
};
