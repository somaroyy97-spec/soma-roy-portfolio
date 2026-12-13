import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { audioManager } from '../lib/audioManager';
import type {
  AudioChannelKey,
  AudioPreferences,
  AudioVolumeKey,
  SoundEffectId,
} from '../lib/audioConfig';
import type { SectionId } from '../lib/navigation';

interface AudioContextValue {
  prefs: AudioPreferences;
  isSupported: boolean;
  themeLabel: string;
  toggleSound: () => Promise<void>;
  setEnabled: (enable: boolean) => Promise<void>;
  setMasterVolume: (volume: number) => void;
  setVolume: (key: AudioVolumeKey, volume: number) => void;
  setChannel: (channel: AudioChannelKey, value: boolean) => void;
  playSound: (effect: SoundEffectId) => void;
  playLoadingCue: () => Promise<void>;
  syncSection: (section: SectionId) => void;
  getVisualizerLevels: (barCount?: number) => number[];
}

const AudioReactContext = createContext<AudioContextValue | null>(null);

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prefs, setPrefs] = useState<AudioPreferences>(() => audioManager.getPreferences());
  const [themeLabel, setThemeLabel] = useState<string>(() => audioManager.getThemeLabel());
  const isSupported = useMemo(() => audioManager.isSupported(), []);

  useEffect(() => {
    return audioManager.subscribe((nextPrefs) => {
      setPrefs(nextPrefs);
      setThemeLabel(audioManager.getThemeLabel());
    });
  }, []);

  const toggleSound = useCallback(async () => {
    await audioManager.toggleEnabled();
  }, []);

  const setEnabled = useCallback(async (enable: boolean) => {
    await audioManager.setEnabled(enable);
  }, []);

  const setMasterVolume = useCallback((volume: number) => {
    audioManager.setMasterVolume(volume);
  }, []);

  const setVolume = useCallback((key: AudioVolumeKey, volume: number) => {
    audioManager.setVolume(key, volume);
  }, []);

  const setChannel = useCallback((channel: AudioChannelKey, value: boolean) => {
    audioManager.setChannel(channel, value);
  }, []);

  const playSound = useCallback((effect: SoundEffectId) => {
    audioManager.play(effect);
  }, []);

  const playLoadingCue = useCallback(async () => {
    await audioManager.playLoadingCue();
  }, []);

  const syncSection = useCallback((section: SectionId) => {
    audioManager.setActiveSection(section);
  }, []);

  const getVisualizerLevels = useCallback((barCount = 4) => {
    return audioManager.getVisualizerLevels(barCount);
  }, []);

  const value = useMemo<AudioContextValue>(
    () => ({
      prefs,
      isSupported,
      themeLabel,
      toggleSound,
      setEnabled,
      setMasterVolume,
      setVolume,
      setChannel,
      playSound,
      playLoadingCue,
      syncSection,
      getVisualizerLevels,
    }),
    [
      prefs,
      isSupported,
      themeLabel,
      toggleSound,
      setEnabled,
      setMasterVolume,
      setVolume,
      setChannel,
      playSound,
      playLoadingCue,
      syncSection,
      getVisualizerLevels,
    ],
  );

  return <AudioReactContext.Provider value={value}>{children}</AudioReactContext.Provider>;
};

export function useAudio(): AudioContextValue {
  const ctx = useContext(AudioReactContext);
  if (!ctx) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return ctx;
}
