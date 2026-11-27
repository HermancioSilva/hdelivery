import React, { createContext, useContext, useState } from 'react';
import { View } from 'react-native';

interface SettingsContextData {
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
  soundEnabled: boolean;
  setSoundEnabled: (value: boolean) => void;
  notificationsEnabled: boolean;
  setNotificationsEnabled: (value: boolean) => void;
  language: string;
  setLanguage: (lang: string) => void;
  biometricsEnabled: boolean;
  setBiometricsEnabled: (value: boolean) => void;
}

const SettingsContext = createContext<SettingsContextData>({} as SettingsContextData);

export const SettingsProvider = ({ children }: { children: React.ReactNode }) => {
  const [darkMode, setDarkMode] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [language, setLanguage] = useState('Português (Angola)');
  const [biometricsEnabled, setBiometricsEnabled] = useState(true);

  return (
    <SettingsContext.Provider
      value={{
        darkMode,
        setDarkMode,
        soundEnabled,
        setSoundEnabled,
        notificationsEnabled,
        setNotificationsEnabled,
        language,
        setLanguage,
        biometricsEnabled,
        setBiometricsEnabled,
      }}
    >
      {/* Se o darkMode estiver ativo, injeta a classe 'dark' para o NativeWind */}
      <View className={`flex-1 ${darkMode ? 'dark' : ''}`}>
        {children}
      </View>
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);