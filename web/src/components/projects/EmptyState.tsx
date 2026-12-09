import { Box, Button, Typography } from '@mui/material';
import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded';
import { motion } from 'framer-motion';
import GlassPanel from '../common/GlassPanel';
import { COLORS } from '../../theme/theme';

interface EmptyStateProps {
  filterLabel: string;
  onReset: () => void;
}

export default function EmptyState({ filterLabel, onReset }: EmptyStateProps) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
    <GlassPanel role="status" sx={{ py: { xs: 6, md: 8 }, px: 3, textAlign: 'center' }}>
      <Box
        sx={{
          width: 56,
          height: 56,
          mx: 'auto',
          mb: 2,
          display: 'grid',
          placeItems: 'center',
          borderRadius: '50%',
          background: 'var(--accent-soft)',
          color: COLORS.indigo,
        }}
      >
        <SearchOffRoundedIcon />
      </Box>
      <Typography variant="h6" component="p">
        No projects use “{filterLabel}” yet
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 0.75, mb: 3 }}>
        Try a different technology or category, or browse everything.
      </Typography>
      <Button variant="outlined" onClick={onReset} sx={{ color: COLORS.text, borderColor: 'var(--border-strong)' }}>
        Show all projects
      </Button>
    </GlassPanel>
    </motion.div>
  );
}
