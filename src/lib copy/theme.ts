import { DarkTheme, DefaultTheme } from 'expo-router';
import type { Theme } from 'expo-router/react-navigation';

type ThemeColors = {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  success: string;
  successForeground: string;
  border: string;
  input: string;
  ring: string;
  radius: string;
  chart1: string;
  chart2: string;
  chart3: string;
  chart4: string;
  chart5: string;
};

export const THEME: Record<'light' | 'dark', ThemeColors> = {
  light: {
    background: 'hsl(0 0% 100%)',
    foreground: 'hsl(215 16% 27%)',
    card: 'hsl(210 20% 98%)',
    cardForeground: 'hsl(215 16% 27%)',
    popover: 'hsl(0 0% 100%)',
    popoverForeground: 'hsl(215 16% 27%)',
    primary: 'hsl(262 83% 58%)',
    primaryForeground: 'hsl(0 0% 100%)',
    secondary: 'hsl(257 92% 85%)',
    secondaryForeground: 'hsl(262 83% 58%)',
    muted: 'hsl(220 14% 96%)',
    mutedForeground: 'hsl(220 9% 46%)',
    accent: 'hsl(257 92% 85%)',
    accentForeground: 'hsl(262 83% 58%)',
    destructive: 'hsl(0 84% 60%)',
    destructiveForeground: 'hsl(0 0% 100%)', // Corrigido de snake_case para camelCase
    success: 'hsl(142 71% 45%)',
    successForeground: 'hsl(0 0% 100%)',
    border: 'hsl(220 13% 91%)',
    input: 'hsl(220 13% 91%)',
    ring: 'hsl(262 83% 58%)',
    radius: '0.625rem',
    chart1: 'hsl(12 76% 61%)',
    chart2: 'hsl(173 58% 39%)',
    chart3: 'hsl(197 37% 24%)',
    chart4: 'hsl(43 74% 66%)',
    chart5: 'hsl(27 87% 67%)',
  },
  dark: {
    background: 'hsl(222 47% 11%)',
    foreground: 'hsl(220 14% 96%)',
    card: 'hsl(217 33% 17%)',
    cardForeground: 'hsl(220 14% 96%)',
    popover: 'hsl(222 47% 11%)',
    popoverForeground: 'hsl(220 14% 96%)',
    primary: 'hsl(257 92% 85%)',
    primaryForeground: 'hsl(222 47% 11%)',
    secondary: 'hsl(262 83% 58%)',
    secondaryForeground: 'hsl(0 0% 100%)',
    muted: 'hsl(217 33% 17%)',
    mutedForeground: 'hsl(215 20% 65%)',
    accent: 'hsl(262 83% 58%)',
    accentForeground: 'hsl(0 0% 100%)',
    destructive: 'hsl(0 63% 31%)',
    destructiveForeground: 'hsl(0 93% 84%)',
    success: 'hsl(161 86% 17%)',
    successForeground: 'hsl(150 60% 63%)',
    border: 'hsl(215 25% 27%)',
    input: 'hsl(215 25% 27%)',
    ring: 'hsl(257 92% 85%)',
    radius: '0.625rem',
    chart1: 'hsl(220 70% 50%)',
    chart2: 'hsl(160 60% 45%)',
    chart3: 'hsl(30 80% 55%)',
    chart4: 'hsl(280 65% 60%)',
    chart5: 'hsl(340 75% 55%)',
  },
};

export const NAV_THEME: Record<'light' | 'dark', Theme> = {
  light: {
    ...DefaultTheme,
    dark: false,
    colors: {
      ...DefaultTheme.colors, // Protege os fallbacks internos do Expo Router
      background: THEME.light.background,
      border: THEME.light.border,
      card: THEME.light.card,
      notification: THEME.light.destructive,
      primary: THEME.light.primary,
      text: THEME.light.foreground,
    },
  },
  dark: {
    ...DarkTheme,
    dark: true,
    colors: {
      ...DarkTheme.colors,
      background: THEME.dark.background,
      border: THEME.dark.border,
      card: THEME.dark.card,
      notification: THEME.dark.destructive,
      primary: THEME.dark.primary,
      text: THEME.dark.foreground,
    },
  },
};