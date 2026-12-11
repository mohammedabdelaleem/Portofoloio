import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Box, ButtonBase, Typography } from '@mui/material';
import { ALL_FILTER_ID } from '../../data/filters';
import type { FilterGroup } from '../../data/filters';
import { COLORS, GRADIENT } from '../../theme/theme';
import { filterId } from '../../utils/filtering';

interface FilterChipProps {
  label: string;
  count: number;
  selected: boolean;
  onClick: () => void;
}

function FilterChip({ label, count, selected, onClick }: FilterChipProps) {
  return (
    <ButtonBase
      onClick={onClick}
      aria-pressed={selected}
      sx={{
        flexShrink: 0,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1,
        px: 1.75,
        py: 0.85,
        borderRadius: 99,
        fontSize: 14,
        fontWeight: 600,
        color: selected ? 'var(--on-accent)' : count === 0 ? 'var(--muted-faint)' : COLORS.text,
        border: `1px solid ${selected ? 'transparent' : COLORS.border}`,
        background: selected ? GRADIENT : 'var(--surface)',
        boxShadow: selected ? '0 8px 28px -10px var(--accent-glow)' : 'none',
        transition: 'all 0.25s ease',
        '&:hover': {
          borderColor: selected ? 'transparent' : 'var(--accent-line-strong)',
          background: selected ? GRADIENT : 'var(--accent-soft)',
        },
      }}
    >
      {label}
      <Box
        component="span"
        sx={{
          minWidth: 20,
          px: 0.6,
          borderRadius: 99,
          fontSize: 11.5,
          lineHeight: '20px',
          textAlign: 'center',
          background: selected ? 'var(--on-accent-badge)' : 'var(--surface-strong)',
        }}
      >
        {count}
      </Box>
    </ButtonBase>
  );
}

/**
 * A row of chips. On small screens it scrolls horizontally inside its own box (the page never
 * overflows) and fades the edge that still has hidden chips, as a subtle scroll hint.
 */
function ScrollRow({ children, label }: { children: ReactNode; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const x = Math.abs(el.scrollLeft);
    setEdges({ start: x > 4, end: max - x > 4 });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [update, children]);

  const fade = (side: 'start' | 'end', visible: boolean) => (
    <Box
      aria-hidden="true"
      sx={{
        display: { xs: 'block', md: 'none' },
        position: 'absolute',
        top: 0,
        bottom: 0,
        [side === 'start' ? 'left' : 'right']: 0,
        width: 28,
        pointerEvents: 'none',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.2s ease',
        background: `linear-gradient(${side === 'start' ? 'to right' : 'to left'}, var(--bg), transparent)`,
      }}
    />
  );

  return (
    <Box sx={{ position: 'relative', minWidth: 0, flexGrow: 1 }}>
      <Box
        ref={ref}
        role={label ? 'group' : undefined}
        aria-label={label}
        onScroll={update}
        sx={{
          display: 'flex',
          gap: 1,
          alignItems: 'center',
          overflowX: { xs: 'auto', md: 'visible' },
          flexWrap: { xs: 'nowrap', md: 'wrap' },
          pb: { xs: 0.5, md: 0 },
          WebkitOverflowScrolling: 'touch',
          scrollBehavior: 'smooth',
          overscrollBehaviorX: 'contain',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
          '@media (prefers-reduced-motion: reduce)': { scrollBehavior: 'auto' },
        }}
      >
        {children}
      </Box>
      {fade('start', edges.start)}
      {fade('end', edges.end)}
    </Box>
  );
}

interface FilterBarProps {
  groups: readonly FilterGroup[];
  selectedId: string;
  counts: Record<string, number>;
  hideEmpty: boolean;
  onSelect: (id: string) => void;
}

export default function FilterBar({ groups, selectedId, counts, hideEmpty, onSelect }: FilterBarProps) {
  return (
    <Box role="group" aria-label="Filter projects" sx={{ display: 'flex', flexDirection: 'column', gap: 2.25 }}>
      <ScrollRow>
        <FilterChip
          label="All Projects"
          count={counts[ALL_FILTER_ID] ?? 0}
          selected={selectedId === ALL_FILTER_ID}
          onClick={() => onSelect(ALL_FILTER_ID)}
        />
      </ScrollRow>

      {groups.map((group) => {
        const visible = group.options.filter((option) => {
          const id = filterId(group, option);
          return !hideEmpty || (counts[id] ?? 0) > 0 || id === selectedId;
        });
        if (visible.length === 0) return null;

        return (
          <Box
            key={group.id}
            role="group"
            aria-label={`${group.label} filters`}
            sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: { xs: 1, md: 2 }, alignItems: { md: 'center' } }}
          >
            <Typography
              sx={{
                width: { md: 108 },
                flexShrink: 0,
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 12,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: COLORS.muted,
              }}
            >
              {group.label}
            </Typography>
            <ScrollRow>
              {visible.map((option) => {
                const id = filterId(group, option);
                return (
                  <FilterChip
                    key={id}
                    label={option.label}
                    count={counts[id] ?? 0}
                    selected={selectedId === id}
                    onClick={() => onSelect(id)}
                  />
                );
              })}
            </ScrollRow>
          </Box>
        );
      })}
    </Box>
  );
}
