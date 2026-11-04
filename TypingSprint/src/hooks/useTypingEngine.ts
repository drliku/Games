import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { generateChunk, type Mode, type Segment, type TextChunk } from '../lib/text';

export type Status = 'idle' | 'running' | 'finished';

export interface Sample {
  t: number; // second
  wpm: number;
  raw: number;
  errors: number; // mistakes made during this second
}

export interface Results {
  wpm: number;
  raw: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  duration: number;
  samples: Sample[];
  mode: Mode;
}

interface State {
  text: string;
  segments: Segment[];
  typed: string;
  status: Status;
  startedAt: number;
  correctKeys: number;
  errorKeys: number;
  session: number;
}

type Action =
  | { type: 'insert'; chars: string; now: number }
  | { type: 'backspace' }
  | { type: 'deleteWord' }
  | { type: 'append'; chunk: TextChunk }
  | { type: 'reset'; chunk: TextChunk }
  | { type: 'finish' };

const NORMALIZE: Record<string, string> = {
  ' ': ' ',
  '‘': "'",
  '’': "'",
  '“': '"',
  '”': '"',
  '–': '-',
  '—': '-',
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'insert': {
      if (state.status === 'finished') return state;
      let { typed, correctKeys, errorKeys, status, startedAt } = state;
      for (const rawCh of action.chars) {
        if (typed.length >= state.text.length) break;
        if (rawCh === '\n' || rawCh === '\r' || rawCh === '\t') continue;
        const ch = NORMALIZE[rawCh] ?? rawCh;
        if (ch === state.text[typed.length]) correctKeys++;
        else errorKeys++;
        typed += ch;
      }
      if (typed === state.typed) return state;
      // The timer starts exactly once: on the first accepted character.
      if (status === 'idle') {
        status = 'running';
        startedAt = action.now;
      }
      return { ...state, typed, correctKeys, errorKeys, status, startedAt };
    }
    case 'backspace':
      if (state.status === 'finished' || !state.typed) return state;
      return { ...state, typed: state.typed.slice(0, -1) };
    case 'deleteWord': {
      if (state.status === 'finished' || !state.typed) return state;
      const trimmed = state.typed.replace(/\s+$/, '');
      const cut = trimmed.lastIndexOf(' ') + 1;
      return { ...state, typed: state.typed.slice(0, cut) };
    }
    case 'append':
      return {
        ...state,
        text: state.text + action.chunk.text,
        segments: [...state.segments, ...action.chunk.segments],
      };
    case 'reset':
      return {
        text: action.chunk.text,
        segments: action.chunk.segments,
        typed: '',
        status: 'idle',
        startedAt: 0,
        correctKeys: 0,
        errorKeys: 0,
        session: state.session + 1,
      };
    case 'finish':
      return state.status === 'running' ? { ...state, status: 'finished' } : state;
  }
}

export function countCorrect(text: string, typed: string) {
  let n = 0;
  for (let i = 0; i < typed.length; i++) if (typed[i] === text[i]) n++;
  return n;
}

const wpmOf = (chars: number, seconds: number) => (seconds > 0 ? chars / 5 / (seconds / 60) : 0);
const accuracyOf = (correct: number, errors: number) =>
  correct + errors === 0 ? 100 : (correct / (correct + errors)) * 100;

interface Options {
  mode: Mode;
  duration: number;
  onKeystroke?: (correct: boolean) => void;
}

const TICK_MS = 200;
const LOOKAHEAD = 160; // keep at least this many untyped characters ahead

export function useTypingEngine({ mode, duration, onKeystroke }: Options) {
  const [state, dispatch] = useReducer(reducer, undefined, () => ({
    ...(() => {
      const c = generateChunk(mode, 0);
      return { text: c.text, segments: c.segments };
    })(),
    typed: '',
    status: 'idle' as Status,
    startedAt: 0,
    correctKeys: 0,
    errorKeys: 0,
    session: 0,
  }));
  const [elapsed, setElapsed] = useState(0);
  const [results, setResults] = useState<Results | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const keyRef = useRef(onKeystroke);
  keyRef.current = onKeystroke;
  const samplesRef = useRef<Sample[]>([]);
  const errorsAtLastSample = useRef(0);
  const appendingFor = useRef(-1);

  // Keep text flowing: in facts mode the next fact appears seamlessly.
  useEffect(() => {
    const remaining = state.text.length - state.typed.length;
    if (remaining >= LOOKAHEAD || state.status === 'finished') return;
    if (appendingFor.current === state.text.length) return;
    appendingFor.current = state.text.length;
    const lastWord = state.text.slice(state.text.lastIndexOf(' ') + 1);
    dispatch({ type: 'append', chunk: generateChunk(modeRef.current, state.text.length, lastWord) });
  }, [state.text, state.typed.length, state.status]);

  const buildResults = useCallback(
    (s: State, seconds: number): Results => {
      const correctChars = countCorrect(s.text, s.typed);
      return {
        wpm: wpmOf(correctChars, seconds),
        raw: wpmOf(s.typed.length, seconds),
        accuracy: accuracyOf(s.correctKeys, s.errorKeys),
        correctChars,
        incorrectChars: s.errorKeys,
        duration: seconds,
        samples: samplesRef.current.slice(),
        mode: modeRef.current,
      };
    },
    [],
  );

  // A single interval per running session drives the clock and the WPM samples.
  useEffect(() => {
    if (state.status !== 'running') return;
    const startedAt = state.startedAt;
    const tick = () => {
      const s = stateRef.current;
      const secs = Math.min((performance.now() - startedAt) / 1000, duration);
      const whole = Math.floor(secs);
      while (samplesRef.current.length < whole) {
        const t = samplesRef.current.length + 1;
        samplesRef.current.push({
          t,
          wpm: wpmOf(countCorrect(s.text, s.typed), t),
          raw: wpmOf(s.typed.length, t),
          errors: s.errorKeys - errorsAtLastSample.current,
        });
        errorsAtLastSample.current = s.errorKeys;
      }
      setElapsed(secs);
      if (secs >= duration) {
        setResults(buildResults(s, duration));
        dispatch({ type: 'finish' });
      }
    };
    const id = window.setInterval(tick, TICK_MS);
    return () => window.clearInterval(id);
  }, [state.status, state.startedAt, state.session, duration, buildResults]);

  const resetWith = useCallback((chunk: TextChunk) => {
    samplesRef.current = [];
    errorsAtLastSample.current = 0;
    appendingFor.current = -1;
    setElapsed(0);
    setResults(null);
    dispatch({ type: 'reset', chunk });
  }, []);

  /** Start a completely fresh session with new words or facts. */
  const newTest = useCallback(() => resetWith(generateChunk(modeRef.current, 0)), [resetWith]);

  /** Restart with exactly the same text. */
  const retry = useCallback(() => {
    const s = stateRef.current;
    resetWith({ text: s.text, segments: s.segments });
  }, [resetWith]);

  const insert = useCallback((chars: string) => {
    const s = stateRef.current;
    if (s.status === 'finished' || !chars) return;
    const cb = keyRef.current;
    if (cb) {
      const ch = chars[chars.length - 1];
      const pos = s.typed.length + chars.length - 1;
      if (pos < s.text.length) cb(ch === s.text[pos]);
    }
    dispatch({ type: 'insert', chars, now: performance.now() });
  }, []);

  const backspace = useCallback(() => dispatch({ type: 'backspace' }), []);
  const deleteWord = useCallback(() => dispatch({ type: 'deleteWord' }), []);

  const liveSeconds = state.status === 'running' ? elapsed : 0;
  const correctChars = countCorrect(state.text, state.typed);

  return {
    text: state.text,
    typed: state.typed,
    segments: state.segments,
    status: state.status,
    session: state.session,
    timeLeft: Math.max(0, duration - (state.status === 'idle' ? 0 : elapsed)),
    liveWpm: liveSeconds >= 1 ? wpmOf(correctChars, liveSeconds) : 0,
    liveAccuracy: accuracyOf(state.correctKeys, state.errorKeys),
    results,
    insert,
    backspace,
    deleteWord,
    newTest,
    retry,
  };
}
