import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, SlidersHorizontal, X } from 'lucide-react';
import { useAudio } from '../context/AudioContext';
import type { AudioChannelKey, AudioVolumeKey } from '../lib/audioConfig';

interface AudioControllerProps {
  isReduced: boolean;
}

/**
 * Live Web Audio API visualizer driven by AnalyserNode levels without React re-renders.
 */
const AudioWaveform: React.FC<{ active: boolean; isReduced: boolean }> = ({
  active,
  isReduced,
}) => {
  const { getVisualizerLevels } = useAudio();
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (!active || isReduced) {
      barRefs.current.forEach((bar) => {
        if (bar) bar.style.transform = active ? 'scaleY(0.75)' : 'scaleY(0.28)';
      });
      return;
    }

    let rafId = 0;
    let tick = 0;
    const animate = () => {
      if (document.hidden) {
        rafId = window.requestAnimationFrame(animate);
        return;
      }
      tick += 0.08;
      const levels = getVisualizerLevels(4);
      for (let i = 0; i < 4; i += 1) {
        const bar = barRefs.current[i];
        if (!bar) continue;
        // Blend live AnalyserNode energy with gentle breathing floor while stems decode
        const fallbackWave = 0.35 + 0.3 * Math.abs(Math.sin(tick + i * 0.9));
        const level = Math.max(levels[i] ?? 0.2, fallbackWave * 0.55);
        bar.style.transform = `scaleY(${Math.min(1, Math.max(0.22, level)).toFixed(2)})`;
      }
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, isReduced, getVisualizerLevels]);

  return (
    <span className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
      {[0, 1, 2, 3].map((idx) => (
        <span
          key={idx}
          ref={(el) => {
            barRefs.current[idx] = el;
          }}
          style={{ transform: active ? 'scaleY(0.75)' : 'scaleY(0.28)', transformOrigin: 'bottom' }}
          className={`h-3.5 w-[2px] rounded-full transition-colors ${
            active ? 'bg-[#C63225]' : 'bg-[#AAA49A]/50'
          }`}
        />
      ))}
    </span>
  );
};

interface BusControlRowProps {
  id: string;
  label: string;
  description: string;
  volume: number;
  enabled: boolean;
  masterEnabled: boolean;
  onVolumeChange: (val: number) => void;
  onToggle: (next: boolean) => void;
}

const BusControlRow: React.FC<BusControlRowProps> = ({
  id,
  label,
  description,
  volume,
  enabled,
  masterEnabled,
  onVolumeChange,
  onToggle,
}) => {
  const pct = Math.round(volume * 100);
  const disabled = !masterEnabled;

  return (
    <div className="py-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <label htmlFor={id} className="block text-xs font-medium tracking-[0.04em] text-[#F1E9D8]">
            {label}
          </label>
          <p className="text-[10px] leading-snug text-[#AAA49A]">{description}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="w-8 text-right font-mono text-[11px] tabular-nums text-[#F1E9D8]/80">
            {enabled ? `${pct}%` : 'Off'}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            aria-label={`Toggle ${label}`}
            disabled={disabled}
            onClick={() => onToggle(!enabled)}
            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
              enabled && !disabled
                ? 'border-[#C63225]/70 bg-[#C63225]/35'
                : 'border-[#F1E9D8]/16 bg-[#171717]'
            } ${disabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer'}`}
          >
            <span
              aria-hidden="true"
              className={`inline-block h-3.5 w-3.5 rounded-full transition-transform ${
                enabled && !disabled
                  ? 'translate-x-4 bg-[#F1E9D8] shadow-[0_0_8px_rgba(198,50,37,0.7)]'
                  : 'translate-x-0.5 bg-[#AAA49A]'
              }`}
            />
          </button>
        </div>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={1}
        value={pct}
        disabled={disabled || !enabled}
        onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
        aria-label={`${label} volume`}
        className="mt-2 h-1 w-full cursor-pointer appearance-none rounded-full bg-[#F1E9D8]/14 accent-[#C63225] disabled:cursor-not-allowed disabled:opacity-40"
      />
    </div>
  );
};

export const AudioController: React.FC<AudioControllerProps> = ({ isReduced }) => {
  const { prefs, isSupported, themeLabel, toggleSound, setVolume, setChannel, playSound } =
    useAudio();
  const [panelOpen, setPanelOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!panelOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setPanelOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPanelOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [panelOpen]);

  if (!isSupported) return null;

  const masterPercent = Math.round(prefs.masterVolume * 100);

  return (
    <div ref={containerRef} className="relative flex items-center shrink-0">
      <div
        className={`liquid-glass flex h-10 items-center rounded-full transition-all duration-300 ${
          prefs.enabled
            ? 'border-[#C63225]/55 shadow-[0_0_22px_rgba(198,50,37,0.28)]'
            : 'hover:border-[#F1E9D8]/25'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            void toggleSound();
          }}
          aria-pressed={prefs.enabled}
          aria-label={prefs.enabled ? 'Mute cinematic audio' : 'Enable cinematic audio'}
          title={prefs.enabled ? 'Sound On — Click to mute' : 'Sound Off — Click to enable'}
          className="flex h-full items-center gap-2 rounded-l-full px-3 text-[10px] tracking-[0.16em] uppercase transition-colors whitespace-nowrap"
        >
          {prefs.enabled ? (
            <Volume2 className="h-3.5 w-3.5 text-[#C63225]" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-[#AAA49A]" />
          )}
          <AudioWaveform active={prefs.enabled} isReduced={isReduced} />
          <span
            className={`hidden xl:inline ${
              prefs.enabled ? 'text-[#F1E9D8]' : 'text-[#AAA49A]'
            }`}
          >
            {prefs.enabled ? 'Sound' : 'Muted'}
          </span>
        </button>

        <span aria-hidden="true" className="hidden h-4 w-[1px] bg-[#F1E9D8]/12 sm:block" />

        <button
          type="button"
          onClick={() => {
            playSound('buttonClick');
            setPanelOpen((prev) => !prev);
          }}
          aria-expanded={panelOpen}
          aria-controls="audio-settings-popover"
          aria-label="Open audio mixer settings"
          title="Audio mixer settings"
          className="hidden h-full items-center justify-center rounded-r-full px-2.5 text-[#AAA49A] transition-colors hover:text-[#F1E9D8] sm:flex"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
        </button>
      </div>

      {panelOpen && (
        <div
          id="audio-settings-popover"
          role="dialog"
          aria-label="Cinematic audio mixer"
          className="absolute top-12 right-0 z-[80] w-80 rounded-2xl border border-[#F1E9D8]/22 bg-[#101010]/96 p-4 text-left shadow-[0_24px_64px_rgba(0,0,0,0.9)] backdrop-blur-2xl"
        >
          <div className="flex items-center justify-between border-b border-[#F1E9D8]/10 pb-2.5">
            <div className="min-w-0 pr-2">
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#C63225]">
                Original Soundtrack
              </p>
              <p className="truncate font-serif text-sm text-[#F1E9D8]">Cinematic Audio Mixer</p>
              <p className="mt-0.5 truncate text-[10px] text-[#AAA49A]">{themeLabel}</p>
            </div>
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              aria-label="Close audio settings"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#F1E9D8]/15 text-[#AAA49A] transition-colors hover:border-[#C63225]/60 hover:text-[#F1E9D8]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Master Sound Enable / Mute Row */}
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs font-medium text-[#F1E9D8]">Global Sound</span>
            <button
              type="button"
              onClick={() => {
                void toggleSound();
              }}
              aria-pressed={prefs.enabled}
              className={`rounded-full border px-3 py-1 text-[10px] tracking-[0.16em] uppercase transition-colors ${
                prefs.enabled
                  ? 'border-[#C63225]/70 bg-[#C63225]/25 text-[#F1E9D8]'
                  : 'border-[#F1E9D8]/15 bg-[#171717] text-[#AAA49A] hover:text-[#F1E9D8]'
              }`}
            >
              {prefs.enabled ? 'On' : 'Off'}
            </button>
          </div>

          {/* Master Volume Slider */}
          <div className="mt-3 border-b border-[#F1E9D8]/10 pb-3">
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="master-volume-slider"
                className="text-[11px] tracking-[0.12em] uppercase text-[#AAA49A]"
              >
                Master Volume
              </label>
              <span className="font-mono text-xs tabular-nums text-[#F1E9D8]">
                {masterPercent}%
              </span>
            </div>
            <input
              id="master-volume-slider"
              type="range"
              min={0}
              max={100}
              step={1}
              value={masterPercent}
              onChange={(e) => setVolume('masterVolume', Number(e.target.value) / 100)}
              aria-label="Master audio volume"
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#F1E9D8]/15 accent-[#C63225]"
            />
          </div>

          {/* Independent Bus Volume Sliders + Toggles */}
          <div className="mt-1 divide-y divide-[#F1E9D8]/8">
            <BusControlRow
              id="music-volume-slider"
              label="Background Music"
              description="Taiko, Shakuhachi, Koto & orchestral stems"
              volume={prefs.musicVolume}
              enabled={prefs.musicEnabled}
              masterEnabled={prefs.enabled}
              onVolumeChange={(v) => setVolume('musicVolume', v)}
              onToggle={(next) => {
                setChannel('musicEnabled', next);
                playSound('buttonClick');
              }}
            />
            <BusControlRow
              id="sfx-volume-slider"
              label="Interface SFX"
              description="Koto plucks, paper-brush & navigation cues"
              volume={prefs.sfxVolume}
              enabled={prefs.uiEnabled}
              masterEnabled={prefs.enabled}
              onVolumeChange={(v) => setVolume('sfxVolume', v)}
              onToggle={(next) => {
                setChannel('uiEnabled', next);
                if (next) playSound('kotoPluck');
              }}
            />
            <BusControlRow
              id="ambience-volume-slider"
              label="Atmospheric Ambience"
              description="Subtle mountain air & petal texture (~4%)"
              volume={prefs.ambienceVolume}
              enabled={prefs.ambientEnabled}
              masterEnabled={prefs.enabled}
              onVolumeChange={(v) => setVolume('ambienceVolume', v)}
              onToggle={(next) => {
                setChannel('ambientEnabled', next);
                playSound('buttonClick');
              }}
            />
            <BusControlRow
              id="cinematic-volume-slider"
              label="Cinematic Transitions"
              description="Temple bells & Karate Taiko accents"
              volume={prefs.cinematicVolume}
              enabled={prefs.cinematicEnabled}
              masterEnabled={prefs.enabled}
              onVolumeChange={(v) => setVolume('cinematicVolume', v)}
              onToggle={(next) => {
                setChannel('cinematicEnabled', next);
                playSound('buttonClick');
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export const MobileAudioSettingsPanel: React.FC<{ isReduced: boolean }> = ({ isReduced }) => {
  const { prefs, isSupported, themeLabel, toggleSound, setVolume, setChannel, playSound } =
    useAudio();

  if (!isSupported) return null;

  const masterPercent = Math.round(prefs.masterVolume * 100);

  const buses: {
    key: AudioChannelKey;
    volKey: AudioVolumeKey;
    label: string;
  }[] = [
    { key: 'musicEnabled', volKey: 'musicVolume', label: 'Music' },
    { key: 'uiEnabled', volKey: 'sfxVolume', label: 'UI SFX' },
    { key: 'ambientEnabled', volKey: 'ambienceVolume', label: 'Ambience' },
    { key: 'cinematicEnabled', volKey: 'cinematicVolume', label: 'Cinematic' },
  ];

  return (
    <div className="rounded-xl border border-[#F1E9D8]/12 bg-[#141414]/90 p-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {prefs.enabled ? (
              <Volume2 className="h-4 w-4 shrink-0 text-[#C63225]" />
            ) : (
              <VolumeX className="h-4 w-4 shrink-0 text-[#AAA49A]" />
            )}
            <span className="text-xs tracking-[0.16em] uppercase text-[#F1E9D8]">
              Cinematic Audio
            </span>
            <AudioWaveform active={prefs.enabled} isReduced={isReduced} />
          </div>
          <p className="mt-0.5 truncate text-[10px] text-[#AAA49A]">{themeLabel}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            void toggleSound();
          }}
          aria-pressed={prefs.enabled}
          className={`min-h-[34px] shrink-0 rounded-full border px-3 text-[10px] tracking-[0.16em] uppercase transition-colors ${
            prefs.enabled
              ? 'border-[#C63225]/70 bg-[#C63225]/25 text-[#F1E9D8]'
              : 'border-[#F1E9D8]/20 text-[#AAA49A]'
          }`}
        >
          {prefs.enabled ? 'Sound On' : 'Muted'}
        </button>
      </div>

      <div className="mt-3">
        <div className="mb-1 flex items-center justify-between text-[11px] text-[#AAA49A]">
          <label htmlFor="mobile-volume-slider">Master Volume</label>
          <span className="font-mono tabular-nums text-[#F1E9D8]">{masterPercent}%</span>
        </div>
        <input
          id="mobile-volume-slider"
          type="range"
          min={0}
          max={100}
          step={1}
          value={masterPercent}
          onChange={(e) => setVolume('masterVolume', Number(e.target.value) / 100)}
          aria-label="Mobile master audio volume"
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#F1E9D8]/15 accent-[#C63225]"
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {buses.map((item) => {
          const active = prefs[item.key] && prefs.enabled;
          const pct = Math.round(prefs[item.volKey] * 100);
          return (
            <div
              key={item.key}
              className={`rounded-lg border p-2 transition-colors ${
                active
                  ? 'border-[#C63225]/45 bg-[#C63225]/12'
                  : 'border-[#F1E9D8]/10 bg-[#0D0D0D]/80'
              } ${!prefs.enabled ? 'opacity-45' : ''}`}
            >
              <div className="flex items-center justify-between gap-1">
                <button
                  type="button"
                  role="switch"
                  aria-checked={prefs[item.key]}
                  disabled={!prefs.enabled}
                  onClick={() => {
                    setChannel(item.key, !prefs[item.key]);
                    playSound('buttonClick');
                  }}
                  className="text-[10px] font-medium tracking-[0.1em] uppercase text-[#F1E9D8]"
                >
                  {item.label}
                </button>
                <span className="font-mono text-[10px] tabular-nums text-[#AAA49A]">
                  {prefs[item.key] ? `${pct}%` : 'Off'}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={pct}
                disabled={!prefs.enabled || !prefs[item.key]}
                onChange={(e) => setVolume(item.volKey, Number(e.target.value) / 100)}
                aria-label={`Mobile ${item.label} volume`}
                className="mt-1.5 h-1 w-full cursor-pointer appearance-none rounded-full bg-[#F1E9D8]/15 accent-[#C63225]"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
