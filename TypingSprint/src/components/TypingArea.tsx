import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MousePointerClick } from 'lucide-react';
import type { CaretStyle, FontSize } from '../lib/settings';
import type { Status } from '../hooks/useTypingEngine';

export const FONT_SIZES: Record<FontSize, string> = {
  small: 'clamp(1.1rem, 4vw, 1.5rem)',
  medium: 'clamp(1.25rem, 4.6vw, 1.9rem)',
  large: 'clamp(1.35rem, 5.2vw, 2.3rem)',
  xlarge: 'clamp(1.5rem, 6vw, 2.8rem)',
};

const VISIBLE_LINES = 3;
// The hidden input always holds this invisible sentinel so that a Backspace on an
// "empty" field still produces an input event on mobile keyboards.
const SENTINEL = '​';

interface Props {
  text: string;
  typed: string;
  status: Status;
  session: number;
  caretStyle: CaretStyle;
  fontSize: FontSize;
  inputRef: RefObject<HTMLInputElement>;
  onInsert: (chars: string) => void;
  onBackspace: () => void;
  onDeleteWord: () => void;
}

interface WordInfo {
  start: number;
  text: string;
}

const Word = memo(function Word({ text, start, typed }: { text: string; start: number; typed: string }) {
  return (
    <span className="word">
      {Array.from(text, (ch, i) => {
        const t = typed[i];
        const state = t === undefined ? '' : t === ch ? ' ok' : ' bad';
        return (
          <span key={i} data-i={start + i} className={`ch${state}${ch === ' ' ? ' sp' : ''}`}>
            {ch}
          </span>
        );
      })}
    </span>
  );
});

export function TypingArea({
  text,
  typed,
  status,
  session,
  caretStyle,
  fontSize,
  inputRef,
  onInsert,
  onBackspace,
  onDeleteWord,
}: Props) {
  const innerRef = useRef<HTMLDivElement>(null);
  const lastValue = useRef(SENTINEL);
  const composing = useRef(false);
  const [focused, setFocused] = useState(false);
  const [caret, setCaret] = useState({ x: 0, y: 0, w: 0, lh: 0, ready: false });
  const [offsetLines, setOffsetLines] = useState(0);
  const [measureTick, setMeasureTick] = useState(0);
  const [typing, setTyping] = useState(false);

  // Words are split once per text change; each keeps its absolute start index.
  const words = useMemo<WordInfo[]>(() => {
    const out: WordInfo[] = [];
    const re = /\S+\s?|\s/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) out.push({ start: m.index, text: m[0] });
    return out;
  }, [text]);

  // Don't render text far beyond the caret; it can't be seen anyway.
  const renderLimit = Math.ceil((typed.length + 500) / 250) * 250;
  const visibleWords = useMemo(() => words.filter((w) => w.start < renderLimit), [words, renderLimit]);

  const resetInput = useCallback(() => {
    const el = inputRef.current;
    if (!el) return;
    el.value = SENTINEL;
    lastValue.current = SENTINEL;
    try {
      el.setSelectionRange(1, 1);
    } catch {
      /* not focusable yet */
    }
  }, [inputRef]);

  // New session: clear the input and line offset.
  useEffect(() => {
    resetInput();
    setOffsetLines(0);
  }, [session, resetInput]);

  // Position the caret on the active character and keep the active line visible.
  useLayoutEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;
    const lh = parseFloat(getComputedStyle(inner).lineHeight) || 40;
    const el = inner.querySelector<HTMLElement>(`[data-i="${typed.length}"]`);
    if (!el) return;
    const top = el.offsetTop + el.offsetHeight / 2;
    const line = Math.max(0, Math.floor(top / lh));
    setCaret({ x: el.offsetLeft, y: line * lh, w: el.offsetWidth, lh, ready: true });
    setOffsetLines((prev) => {
      // Keep the caret on the second visible line once the first line is done.
      const target = Math.max(0, line - 1);
      return target === prev ? prev : target;
    });
  }, [typed.length, visibleWords, fontSize, measureTick, caretStyle]);

  // Re-measure when the container resizes or web fonts finish loading.
  useEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;
    const ro = new ResizeObserver(() => setMeasureTick((t) => t + 1));
    ro.observe(inner);
    document.fonts?.ready.then(() => setMeasureTick((t) => t + 1));
    return () => ro.disconnect();
  }, []);

  // The caret only blinks while the user is idle.
  useEffect(() => {
    setTyping(true);
    const id = window.setTimeout(() => setTyping(false), 550);
    return () => window.clearTimeout(id);
  }, [typed.length]);

  const handleInput = (e: React.FormEvent<HTMLInputElement>) => {
    const el = e.currentTarget;
    const v = el.value;
    const prev = lastValue.current;
    let p = 0;
    while (p < prev.length && p < v.length && prev[p] === v[p]) p++;
    const deletions = prev.length - p;
    const inserted = v.slice(p).split(SENTINEL).join('');
    for (let i = 0; i < deletions; i++) onBackspace();
    if (inserted) onInsert(inserted);
    lastValue.current = v;
    // Reset at safe points (never mid-composition) so the field stays tiny.
    if (!composing.current && (!v.startsWith(SENTINEL) || v.endsWith(' ') || v.length > 24)) resetInput();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const mod = e.ctrlKey || e.metaKey || e.altKey;
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (mod) onDeleteWord();
      else onBackspace();
      return;
    }
    // Cursor movement and editing shortcuts would desync the hidden field.
    if (
      ['Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown', 'Delete'].includes(e.key)
    ) {
      e.preventDefault();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && ['a', 'z', 'y', 'x', 'v'].includes(e.key.toLowerCase())) {
      e.preventDefault();
    }
  };

  const keepCursorAtEnd = (e: React.SyntheticEvent<HTMLInputElement>) => {
    const el = e.currentTarget;
    const end = el.value.length;
    if (el.selectionStart !== end || el.selectionEnd !== end) el.setSelectionRange(end, end);
  };

  const showOverlay = !focused && status !== 'finished';
  const caretH = caret.lh * 0.66;
  const caretBox =
    caretStyle === 'line'
      ? { width: 2.5, height: caretH, y: caret.y + (caret.lh - caretH) / 2, x: caret.x - 1 }
      : caretStyle === 'block'
        ? { width: caret.w, height: caretH, y: caret.y + (caret.lh - caretH) / 2, x: caret.x }
        : { width: caret.w, height: 3, y: caret.y + caret.lh * 0.82, x: caret.x };

  return (
    <div
      className="relative w-full"
      style={{ fontSize: FONT_SIZES[fontSize] }}
      onMouseDown={(e) => {
        // Keep focus in the hidden input when clicking the text.
        e.preventDefault();
        inputRef.current?.focus();
      }}
    >
      <input
        ref={inputRef}
        className="absolute inset-0 h-full w-full cursor-default opacity-0"
        style={{ fontSize: 16, caretColor: 'transparent', color: 'transparent' }}
        type="text"
        defaultValue={SENTINEL}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint="next"
        aria-label="Typing input"
        data-typing-input
        autoFocus
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onCompositionStart={() => (composing.current = true)}
        onCompositionEnd={() => {
          composing.current = false;
        }}
        onPaste={(e) => e.preventDefault()}
        onDrop={(e) => e.preventDefault()}
        onCut={(e) => e.preventDefault()}
        onSelect={keepCursorAtEnd}
        onFocus={(e) => {
          setFocused(true);
          keepCursorAtEnd(e);
        }}
        onBlur={() => setFocused(false)}
      />

      <div
        className="pointer-events-none relative overflow-hidden transition-[filter,opacity] duration-300"
        style={{
          height: `calc(${VISIBLE_LINES} * 1.7em)`,
          filter: showOverlay ? 'blur(5px)' : 'none',
          opacity: showOverlay ? 0.45 : 1,
        }}
        aria-hidden
      >
        <motion.div
          ref={innerRef}
          className="words relative"
          animate={{ y: caret.lh ? -offsetLines * caret.lh : 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 38, mass: 0.6 }}
        >
          {visibleWords.map((w) => (
            <Word key={`${session}-${w.start}`} text={w.text} start={w.start} typed={typed.slice(w.start, w.start + w.text.length)} />
          ))}
          {caret.ready && status !== 'finished' && (
            <div
              className={`caret ${caretStyle === 'block' ? 'block' : ''} ${typing ? '' : 'blink'}`}
              style={{
                width: caretBox.width,
                height: caretBox.height,
                transform: `translate(${caretBox.x}px, ${caretBox.y}px)`,
              }}
            />
          )}
        </motion.div>
      </div>

      <AnimatePresence>
        {showOverlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center gap-2 font-sans text-base text-sub"
          >
            <MousePointerClick size={18} />
            <span className="hidden sm:inline">Click here or press any key to focus</span>
            <span className="sm:hidden">Tap here to start typing</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
