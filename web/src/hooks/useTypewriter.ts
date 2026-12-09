import { useEffect, useState } from 'react';
import { useMediaQuery } from '@mui/material';

interface Options {
  typeSpeed?: number;
  deleteSpeed?: number;
  pause?: number;
}

/** Cycles through phrases with a typing effect. Static for reduced-motion users. */
export function useTypewriter(
  phrases: readonly string[],
  { typeSpeed = 55, deleteSpeed = 28, pause = 1600 }: Options = {},
): string {
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [length, setLength] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (reduceMotion || phrases.length === 0) return;
    const current = phrases[phraseIndex] ?? '';

    let delay = deleting ? deleteSpeed : typeSpeed;
    if (!deleting && length === current.length) delay = pause;
    if (deleting && length === 0) delay = 350;

    const timer = window.setTimeout(() => {
      if (!deleting && length < current.length) {
        setLength(length + 1);
      } else if (!deleting) {
        setDeleting(true);
      } else if (length > 0) {
        setLength(length - 1);
      } else {
        setDeleting(false);
        setPhraseIndex((phraseIndex + 1) % phrases.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [phrases, phraseIndex, length, deleting, reduceMotion, typeSpeed, deleteSpeed, pause]);

  if (reduceMotion) return phrases[0] ?? '';
  return (phrases[phraseIndex] ?? '').slice(0, length);
}
