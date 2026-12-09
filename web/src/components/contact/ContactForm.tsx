import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Alert, Box, Button, Snackbar, Stack, TextField } from '@mui/material';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import { apiEnabled, sendContactMessage } from '../../api/portfolioApi';
import { CONTACT_FORM_ENDPOINT } from '../../data/profile';
import { usePortfolio } from '../../data/PortfolioProvider';
import { COLORS, GRADIENT } from '../../theme/theme';

interface FormValues {
  name: string;
  email: string;
  message: string;
}
type FormErrors = Partial<Record<keyof FormValues, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (values.name.trim().length < 2) errors.name = 'Please enter your name.';
  if (!values.email.trim()) errors.email = 'Please enter your email address.';
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Please enter a valid email address.';
  if (values.message.trim().length < 10) errors.message = 'Please write at least 10 characters.';
  return errors;
}

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    background: 'var(--surface)',
    borderRadius: 3,
    '& fieldset': { borderColor: COLORS.border },
    '&:hover fieldset': { borderColor: 'var(--accent-line-strong)' },
  },
};

export default function ContactForm() {
  const { profile, source } = usePortfolio();
  const [values, setValues] = useState<FormValues>({ name: '', email: '', message: '' });
  const [touched, setTouched] = useState<Partial<Record<keyof FormValues, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ severity: 'success' | 'error'; text: string } | null>(null);

  const errors = validate(values);

  const handleChange = (field: keyof FormValues) => (event: ChangeEvent<HTMLInputElement>) =>
    setValues((prev) => ({ ...prev, [field]: event.target.value }));

  const handleBlur = (field: keyof FormValues) => () => setTouched((prev) => ({ ...prev, [field]: true }));

  const showError = (field: keyof FormValues) => Boolean(touched[field] && errors[field]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setTouched({ name: true, email: true, message: true });
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      if (apiEnabled && source === 'api') {
        await sendContactMessage({ name: values.name.trim(), email: values.email.trim(), message: values.message.trim() });
        setToast({ severity: 'success', text: 'Thanks! Your message has been sent.' });
      } else if (CONTACT_FORM_ENDPOINT) {
        const response = await fetch(CONTACT_FORM_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(values),
        });
        if (!response.ok) throw new Error(`Request failed with ${response.status}`);
        setToast({ severity: 'success', text: 'Thanks! Your message has been sent.' });
      } else {
        // No backend configured: hand the message to the visitor's email app.
        const subject = encodeURIComponent(`Portfolio message from ${values.name.trim()}`);
        const body = encodeURIComponent(`${values.message.trim()}\n\n– ${values.name.trim()} (${values.email.trim()})`);
        window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
        setToast({ severity: 'success', text: 'Opening your email app with the message ready to send.' });
      }
      setValues({ name: '', email: '', message: '' });
      setTouched({});
    } catch {
      setToast({
        severity: 'error',
        text: `Something went wrong. Please email me directly at ${profile.email}.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box component="form" noValidate onSubmit={handleSubmit} aria-label="Contact form">
      <Stack spacing={2.25}>
        <TextField
          label="Your name"
          name="name"
          autoComplete="name"
          value={values.name}
          onChange={handleChange('name')}
          onBlur={handleBlur('name')}
          error={showError('name')}
          helperText={showError('name') ? errors.name : ' '}
          required
          fullWidth
          sx={fieldSx}
        />
        <TextField
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={handleChange('email')}
          onBlur={handleBlur('email')}
          error={showError('email')}
          helperText={showError('email') ? errors.email : ' '}
          required
          fullWidth
          sx={fieldSx}
        />
        <TextField
          label="Message"
          name="message"
          value={values.message}
          onChange={handleChange('message')}
          onBlur={handleBlur('message')}
          error={showError('message')}
          helperText={showError('message') ? errors.message : ' '}
          required
          fullWidth
          multiline
          minRows={5}
          sx={fieldSx}
        />
        <Button
          type="submit"
          size="large"
          variant="contained"
          disabled={submitting}
          endIcon={<SendRoundedIcon />}
          sx={{
            alignSelf: 'flex-start',
            background: GRADIENT,
            color: 'var(--on-accent)',
            '&:hover': { filter: 'brightness(1.08)', background: GRADIENT },
            '&.Mui-disabled': { opacity: 0.6, color: 'var(--on-accent)' },
          }}
        >
          {submitting ? 'Sending…' : 'Send message'}
        </Button>
      </Stack>

      <Snackbar
        open={toast !== null}
        autoHideDuration={6000}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        {toast ? (
          <Alert severity={toast.severity} variant="filled" onClose={() => setToast(null)}>
            {toast.text}
          </Alert>
        ) : undefined}
      </Snackbar>
    </Box>
  );
}
