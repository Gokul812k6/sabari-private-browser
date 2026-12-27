import { Alert, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { MAX_PILGRIMS } from '../types/schemas';
import { useApp } from '../lib/app-state';

export function ConfirmationDialog({ open, onClose }: { open: boolean; onClose(): void }) {
  const { api, booking, setBooking, t, notify } = useApp();
  const [reference, setReference] = useState('');
  const [darshanDate, setDarshanDate] = useState(booking?.preferredDates[0] ?? '');
  const [pilgrims, setPilgrims] = useState(booking?.pilgrims ?? 1);
  const [note, setNote] = useState('');
  const [seen, setSeen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const result = await api.booking.saveConfirmation({ reference, darshanDate, pilgrims, note, officialSeen: seen });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setBooking(result.data);
      notify(t('common.saved'));
      setReference('');
      setNote('');
      setSeen(false);
      onClose();
    } catch {
      setError('Could not save. Please check the details and try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 700 }}>{t('book.confirm.title')}</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ pt: 1 }}>
          <Alert severity="warning">{t('book.confirm.help')}</Alert>
          <TextField
            label={t('book.confirm.reference')}
            value={reference}
            onChange={(e) => setReference(e.target.value.toUpperCase())}
            slotProps={{ htmlInput: { maxLength: 40, spellCheck: false } }}
            autoFocus
          />
          <Stack direction="row" spacing={2}>
            <TextField
              type="date"
              label={t('book.confirm.date')}
              value={darshanDate}
              onChange={(e) => setDarshanDate(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              sx={{ flex: 1 }}
            />
            <TextField
              type="number"
              label={t('book.pilgrims')}
              value={pilgrims}
              onChange={(e) => setPilgrims(Math.min(MAX_PILGRIMS, Math.max(1, Number(e.target.value) || 1)))}
              slotProps={{ htmlInput: { min: 1, max: MAX_PILGRIMS } }}
              sx={{ width: 160 }}
            />
          </Stack>
          <TextField label={t('book.confirm.note')} value={note} onChange={(e) => setNote(e.target.value)} multiline minRows={2} slotProps={{ htmlInput: { maxLength: 500 } }} />
          <FormControlLabel
            control={<Checkbox checked={seen} onChange={(e) => setSeen(e.target.checked)} color="success" />}
            label={<Typography sx={{ fontWeight: 600 }}>{t('book.confirm.seen')}</Typography>}
          />
          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button variant="contained" onClick={() => void save()} disabled={!seen || !reference || !darshanDate || saving}>
          {t('book.confirm.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
