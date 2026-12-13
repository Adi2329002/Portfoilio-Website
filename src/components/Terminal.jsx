import React, { useCallback, useEffect, useRef, useState } from 'react';
import { runCommand, complete } from '../terminal/commands';
import { setProjectFilter } from '../hooks/useProjectFilter';

const BOOT_TEXT = `> system.boot()
> initializing core_modules...
  [██████████████████] 100%
> identity: infrastructure & systems engineer
> pillars: [cloud_infra, security, embedded_iot, ai_ml]
> homelab: proxmox online
> establishing secure connection...`;

const PROMPT = 'root@aditya:~#';
const QUICK_COMMANDS = ['help', 'whoami', 'ls projects', 'experience', 'contact'];
const MAX_HISTORY = 50;
const MAX_LINES = 300;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Side effects the commands are allowed to trigger.
const ctx = {
  openUrl: (url) => window.open(url, '_blank', 'noopener,noreferrer'),
  scrollTo: (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }),
  setFilter: setProjectFilter,
};

const KIND_CLASS = {
  text: 'text-gray-300',
  muted: 'text-gray-500',
  accent: 'text-emerald-400',
  heading: 'text-gray-100 font-bold',
  error: 'text-red-400',
  echo: 'text-gray-100',
};

function Part({ part }) {
  if (typeof part === 'string') return part;
  const external = /^https?:\/\//.test(part.href) || part.href.endsWith('.pdf');
  return (
    <a
      href={part.href}
      {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
      className="underline decoration-emerald-500/50 underline-offset-2 hover:text-emerald-300"
    >
      {part.text}
    </a>
  );
}

const Terminal = () => {
  const [boot, setBoot] = useState(() => (prefersReducedMotion() ? BOOT_TEXT : ''));
  const ready = boot.length === BOOT_TEXT.length;

  const [lines, setLines] = useState([]);
  const [input, setInput] = useState('');
  const historyRef = useRef([]);
  const historyIndexRef = useRef(-1);
  const nextIdRef = useRef(0);

  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  // Boot animation: type BOOT_TEXT out character by character.
  useEffect(() => {
    if (ready) return undefined;
    let i = boot.length;
    const timer = setInterval(() => {
      i += 1;
      setBoot(BOOT_TEXT.slice(0, i));
      if (i >= BOOT_TEXT.length) clearInterval(timer);
    }, 25);
    return () => clearInterval(timer);
    // Runs once; `boot` only seeds the starting position.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the newest output in view (inside the terminal, not the page).
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, boot]);

  const append = useCallback((newLines) => {
    setLines((prev) =>
      [...prev, ...newLines.map((l) => ({ ...l, id: nextIdRef.current++ }))].slice(-MAX_LINES),
    );
  }, []);

  const execute = useCallback(
    (raw) => {
      const value = raw.trim();
      append([{ kind: 'echo', parts: [value], prompt: true }]);
      if (!value) return;

      const history = historyRef.current;
      if (history[history.length - 1] !== value) {
        historyRef.current = [...history, value].slice(-MAX_HISTORY);
      }
      historyIndexRef.current = -1;

      const result = runCommand(value, ctx);
      if (result.clear) setLines([]);
      else append(result.lines);
    },
    [append],
  );

  const handleKeyDown = (e) => {
    const history = historyRef.current;

    if (e.key === 'Enter') {
      e.preventDefault();
      execute(input);
      setInput('');
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const { value, options } = complete(input);
      setInput(value);
      if (options.length > 1) {
        append([{ kind: 'echo', parts: [input], prompt: true }, { kind: 'muted', parts: [options.join('   ')] }]);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!history.length) return;
      const next = historyIndexRef.current === -1 ? history.length - 1 : Math.max(0, historyIndexRef.current - 1);
      historyIndexRef.current = next;
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndexRef.current === -1) return;
      const next = historyIndexRef.current + 1;
      if (next >= history.length) {
        historyIndexRef.current = -1;
        setInput('');
      } else {
        historyIndexRef.current = next;
        setInput(history[next]);
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    } else if (e.key === 'c' && e.ctrlKey && !window.getSelection()?.toString()) {
      e.preventDefault();
      append([{ kind: 'echo', parts: [`${input}^C`], prompt: true }]);
      setInput('');
    }
  };

  // Clicking the terminal focuses the prompt, unless the visitor is selecting text.
  const focusInput = () => {
    if (ready && !window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true });
  };

  const runQuick = (command) => {
    if (!ready) return;
    execute(command);
    inputRef.current?.focus({ preventScroll: true });
  };

  return (
    <div>
      <div className="relative bg-[#050505] rounded-lg border border-gray-800 shadow-2xl overflow-hidden flex flex-col">
        {/* Window chrome */}
        <div className="bg-[#111] px-4 py-3 border-b border-gray-800 flex items-center justify-between">
          <div className="flex gap-2" aria-hidden="true">
            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
          </div>
          <span className="text-xs font-mono text-gray-500">root@aditya-dev: ~</span>
          <div className="flex gap-1" aria-hidden="true">
            <span className="w-1 h-3 bg-emerald-500 animate-pulse"></span>
            <span className="w-1 h-3 bg-emerald-500 animate-pulse delay-75"></span>
            <span className="w-1 h-3 bg-emerald-500 animate-pulse delay-150"></span>
          </div>
        </div>

        {/* Body */}
        <div
          ref={scrollRef}
          onClick={focusInput}
          className="relative p-6 font-mono text-sm md:text-base h-[420px] overflow-y-auto leading-relaxed cursor-text"
        >
          <div
            className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px] pointer-events-none"
            aria-hidden="true"
          ></div>

          <div className="relative z-10">
            <div className="text-emerald-400 whitespace-pre-wrap">{boot}</div>

            {ready && (
              <>
                <p className="text-gray-500 mt-3">
                  Type <span className="text-emerald-400">help</span> to get started.
                </p>

                <div role="log" aria-live="polite" aria-label="Terminal output" className="mt-2">
                  {lines.map((l) => (
                    <div key={l.id} className={`whitespace-pre-wrap break-words ${KIND_CLASS[l.kind] ?? KIND_CLASS.text}`}>
                      {l.prompt && <span className="text-emerald-400">{PROMPT} </span>}
                      {l.parts.map((part, i) => (
                        <Part key={i} part={part} />
                      ))}
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="terminal-input" className="text-emerald-400 shrink-0">
                    {PROMPT}
                  </label>
                  <input
                    id="terminal-input"
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    maxLength={200}
                    autoComplete="off"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    aria-label="Terminal command"
                    className="flex-1 min-w-0 bg-transparent text-gray-100 outline-none caret-emerald-400"
                  />
                </div>
              </>
            )}

            {!ready && (
              <span className="animate-pulse inline-block w-2.5 h-5 bg-emerald-500 ml-1 align-middle shadow-[0_0_8px_#10b981]"></span>
            )}
          </div>
        </div>
      </div>

      {/* Tappable commands for visitors who won't type (especially on phones) */}
      <div className="flex flex-wrap gap-2 mt-4" aria-label="Quick commands">
        {QUICK_COMMANDS.map((command) => (
          <button
            key={command}
            type="button"
            onClick={() => runQuick(command)}
            disabled={!ready}
            className="px-3 py-1.5 rounded border border-gray-800 bg-[#0a0a0a]/80 text-gray-400 font-mono text-xs hover:text-emerald-400 hover:border-emerald-500/50 transition-colors disabled:opacity-40"
          >
            $ {command}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Terminal;
