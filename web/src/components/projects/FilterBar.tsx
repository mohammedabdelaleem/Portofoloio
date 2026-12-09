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

interface FilterBarProps {
  groups: readonly FilterGroup[];
  selectedId: string;
  counts: Record<string, number>;
  hideEmpty: boolean;
  onSelect: (id: string) => void;
}

export default function FilterBar({ groups, selectedId, counts, hideEmpty, onSelect }: FilterBarProps) {
  const rowSx = {
    display: 'flex',
    gap: 1,
    alignItems: 'center',
    overflowX: { xs: 'auto', md: 'visible' },
    flexWrap: { xs: 'nowrap', md: 'wrap' },
    pb: { xs: 0.5, md: 0 },
    scrollbarWidth: 'none',
    '&::-webkit-scrollbar': { display: 'none' },
  } as const;

  return (
    <Box role="group" aria-label="Filter projects" sx={{ display: 'flex', flexDirection: 'column', gap: 2.25 }}>
      <Box sx={rowSx}>
        <FilterChip
          label="All Projects"
          count={counts[ALL_FILTER_ID] ?? 0}
          selected={selectedId === ALL_FILTER_ID}
          onClick={() => onSelect(ALL_FILTER_ID)}
        />
      </Box>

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
            <Box sx={rowSx}>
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
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}
