import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Terminal as TerminalIcon, X, CornerDownLeft } from 'lucide-react';
import {
  autocompleteCommand,
  executeTerminalCommand,
  type TerminalLine,
} from '../lib/terminal';
import type { SectionId } from '../lib/navigation';
import { useAudio } from '../context/AudioContext';

interface TerminalEntry {
  id: number;
  command?: string;
  lines: TerminalLine[];
}

interface DeveloperTerminalProps {
  open: boolean;
  isReduced: boolean;
  onClose: () => void;
  onNavigateSection: (section: SectionId) => void;
  onOpenProject: (projectId: string) => void;
  onToggleMotion: () => void;
}

const INITIAL_ENTRIES: TerminalEntry[] = [
  {
    id: 0,
    lines: [
      { text: 'SOMA ROY // INTERACTIVE PORTFOLIO TERMINAL v1.0', tone: 'accent' },
      {
        text: 'Discipline Meets Code — navigate sections, inspect projects, or control audio via CLI.',
        tone: 'muted',
      },
      {
        text: 'Type "help" to list commands, or click a shortcut below.',
      },
    ],
  },
];

const QUICK_COMMANDS = ['help', 'about', 'projects', 'skills', 'karate', 'contact', 'audio'] as const;

const toneClassMap: Record<NonNullable<TerminalLine['tone']>, string> = {
  default: 'text-[#F1E9D8]/92',
  accent: 'text-[#C63225] font-semibold tracking-[0.06em]',
  muted: 'text-[#AAA49A]',
  success: 'text-[#528DFF]',
  error: 'text-[#E36B5E]',
};

export const DeveloperTerminal: React.FC<DeveloperTerminalProps> = ({
  open,
  isReduced,
  onClose,
  onNavigateSection,
  onOpenProject,
  onToggleMotion,
}) => {
  const { setEnabled, toggleSound, playSound } = useAudio();
  const [entries, setEntries] = useState<TerminalEntry[]>(INITIAL_ENTRIES);
  const [inputValue, setInputValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const nextIdRef = useRef(1);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 40);

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        playSound('menuClose');
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open, onClose, playSound]);

  useEffect(() => {
    if (!open) return;
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries, open]);

  const runCommand = useCallback(
    (rawCommand: string) => {
      const trimmed = rawCommand.trim();
      if (!trimmed) return;

      const result = executeTerminalCommand(trimmed);
      setHistory((prev) => [trimmed, ...prev.slice(0, 29)]);
      setHistoryIndex(-1);
      setInputValue('');

      if (result.isError) {
        playSound('error');
      } else {
        playSound('terminalExec');
      }

      if (result.action.type === 'clear') {
        setEntries([]);
        return;
      }

      if (result.action.type === 'close') {
        playSound('menuClose');
        onClose();
        return;
      }

      const id = nextIdRef.current++;
      setEntries((prev) => [
        ...prev,
        {
          id,
          command: trimmed,
          lines: result.lines,
        },
      ]);

      switch (result.action.type) {
        case 'navigate':
          onClose();
          onNavigateSection(result.action.section);
          break;
        case 'openProject':
          onClose();
          onOpenProject(result.action.projectId);
          break;
        case 'toggleAudio':
          if (typeof result.action.enable === 'boolean') {
            void setEnabled(result.action.enable);
          } else {
            void toggleSound();
          }
          break;
        case 'toggleMotion':
          onToggleMotion();
          break;
        case 'none':
          break;
      }
    },
    [onClose, onNavigateSection, onOpenProject, onToggleMotion, playSound, setEnabled, toggleSound],
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    runCommand(inputValue);
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Tab' && !event.shiftKey && inputValue.trim()) {
      const completed = autocompleteCommand(inputValue);
      if (completed === inputValue) return;
      event.preventDefault();
      setInputValue(completed);
      playSound('terminalKey');
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (history.length === 0) return;
      const nextIdx = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(nextIdx);
      setInputValue(history[nextIdx]);
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInputValue('');
      } else {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInputValue(history[nextIdx]);
      }
      return;
    }

    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      playSound('terminalKey');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Interactive developer terminal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: isReduced ? 0.08 : 0.2 }}
          onClick={() => {
            playSound('menuClose');
            onClose();
          }}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 px-4 py-6 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: isReduced ? 0.08 : 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass flex max-h-[82vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#F1E9D8]/16 shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
          >
            {/* Title Bar */}
            <div className="flex items-center justify-between border-b border-[#F1E9D8]/12 bg-[#111111]/90 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#C63225]/45 bg-[#C63225]/15 text-[#C63225]">
                  <TerminalIcon className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="font-mono text-xs font-medium text-[#F1E9D8]">
                    soma@portfolio:~
                  </p>
                  <p className="hidden text-[10px] tracking-[0.14em] uppercase text-[#AAA49A] sm:block">
                    TAB autocomplete · ↑↓ history · ESC close
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  playSound('menuClose');
                  onClose();
                }}
                aria-label="Close developer terminal"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F1E9D8]/15 text-[#AAA49A] transition-colors hover:border-[#C63225]/60 hover:text-[#F1E9D8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Quick Command Bar */}
            <div
              aria-label="Quick terminal commands"
              className="flex flex-wrap items-center gap-1.5 border-b border-[#F1E9D8]/8 bg-[#0D0D0D]/80 px-4 py-2.5"
            >
              <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#AAA49A]">
                Quick:
              </span>
              {QUICK_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => runCommand(cmd)}
                  className="rounded-md border border-[#F1E9D8]/12 bg-[#171717] px-2.5 py-1 font-mono text-[11px] text-[#F1E9D8]/85 transition-colors hover:border-[#C63225]/60 hover:text-[#F1E9D8]"
                >
                  {cmd}
                </button>
              ))}
            </div>

            {/* Scrollable Output Log */}
            <div
              ref={scrollRef}
              onClick={() => inputRef.current?.focus()}
              className="flex-1 space-y-3 overflow-y-auto bg-[#0A0A0A]/92 px-4 py-4 font-mono text-xs leading-relaxed sm:px-5 sm:text-[13px]"
            >
              {entries.map((entry) => (
                <div key={entry.id} className="space-y-1">
                  {entry.command && (
                    <div className="flex items-center gap-2 text-[#AAA49A]">
                      <span className="text-[#C63225]">soma@dojo:~$</span>
                      <span className="text-[#F1E9D8]">{entry.command}</span>
                    </div>
                  )}
                  <div className="space-y-0.5 pl-0 sm:pl-2">
                    {entry.lines.map((line, index) => (
                      <p
                        key={index}
                        className={`whitespace-pre-wrap break-words ${
                          toneClassMap[line.tone ?? 'default']
                        }`}
                      >
                        {line.text}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Command Input Bar */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[#F1E9D8]/12 bg-[#111111]/95 px-4 py-3"
            >
              <label htmlFor="developer-terminal-input" className="sr-only">
                Terminal command input
              </label>
              <span aria-hidden="true" className="font-mono text-xs font-semibold text-[#C63225]">
                soma@dojo:~$
              </span>
              <input
                ref={inputRef}
                id="developer-terminal-input"
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleInputKeyDown}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="Type a command (e.g. help, skills, projects, open dojo, contact)..."
                className="min-w-0 flex-1 bg-transparent font-mono text-xs text-[#F1E9D8] placeholder:text-[#AAA49A]/55 focus:outline-none sm:text-[13px]"
              />
              <button
                type="submit"
                aria-label="Run terminal command"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#C63225]/55 bg-[#C63225]/20 px-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F1E9D8] transition-colors hover:bg-[#C63225]/35"
              >
                <span>Run</span>
                <CornerDownLeft className="h-3 w-3" />
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
