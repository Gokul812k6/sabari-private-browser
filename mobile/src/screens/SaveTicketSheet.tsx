import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { MAX_PILGRIMS } from '../../shared/src/types/schemas';
import { useApp } from '../app-state';
import { BigButton, Notice, SpeakButton, Txt } from '../components';
import { formatDate, toIsoDate } from '../dates';
import type { TextKey } from '../i18n';
import { colors, fonts, palette, shared } from '../theme';

/** Saving a ticket is the only way to mark a booking as confirmed, and needs the official reference. */
export function SaveTicketSheet() {
  const { savingTicket, setSavingTicket } = useApp();
  return (
    <Modal visible={savingTicket} animationType="slide" onRequestClose={() => setSavingTicket(false)}>
      {savingTicket && <TicketForm />}
    </Modal>
  );
}

function TicketForm() {
  const { stores, booking, setBooking, setSavingTicket, t, say, size } = useApp();
  const [reference, setReference] = useState('');
  const [date, setDate] = useState(() => booking.preferredDates[0] ?? toIsoDate(new Date()));
  const [pilgrims, setPilgrims] = useState(booking.pilgrims);
  const [note, setNote] = useState('');
  const [seen, setSeen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    say('book.confirm.help');
  }, [say]);

  const save = () => {
    const result = stores.booking.saveConfirmation({ reference, darshanDate: date, pilgrims, note, officialSeen: seen });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setBooking(result.data);
    setSavingTicket(false);
    say('common.saved');
  };

  const input = [styles.input, { fontSize: size(18) }];

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: palette.background }} behavior="height">
        <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
          <View style={shared.row}>
            <Txt size={24} weight="bold" style={{ flex: 1 }}>
              {t('book.confirm.title')}
            </Txt>
            <Pressable onPress={() => setSavingTicket(false)} accessibilityLabel={t('common.cancel')} hitSlop={10}>
              <MaterialIcons name="close" size={32} color={palette.text} />
            </Pressable>
          </View>
          <Notice textKey="book.confirm.help" tone="warning" icon="info-outline" />

          <Label textKey="book.confirm.reference" />
          <TextInput
            value={reference}
            onChangeText={setReference}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={40}
            style={input}
            placeholderTextColor={colors.charcoal400}
          />

          <Label textKey="book.confirm.date" />
          <Pressable
            style={({ pressed }) => [styles.input, styles.dateButton, pressed && { opacity: 0.7 }]}
            onPress={() =>
              DateTimePickerAndroid.open({
                value: new Date(`${date}T00:00:00`),
                mode: 'date',
                onValueChange: (_e, picked) => setDate(toIsoDate(picked)),
              })
            }
          >
            <MaterialIcons name="calendar-month" size={26} color={palette.accent} />
            <Txt size={18} weight="semibold">
              {date ? formatDate(date) : t('m.date')}
            </Txt>
          </Pressable>

          <Label textKey="book.pilgrims" />
          <View style={[shared.row, { gap: 24 }]}>
            <BigButton label="−" tone="outline" disabled={pilgrims <= 1} onPress={() => setPilgrims(pilgrims - 1)} style={styles.stepper} />
            <Txt size={30} weight="bold">
              {pilgrims}
            </Txt>
            <BigButton
              label="+"
              tone="outline"
              disabled={pilgrims >= MAX_PILGRIMS}
              onPress={() => setPilgrims(pilgrims + 1)}
              style={styles.stepper}
            />
          </View>

          <Label textKey="book.confirm.note" />
          <TextInput value={note} onChangeText={setNote} maxLength={500} multiline style={[input, { minHeight: 80 }]} />

          <Pressable
            onPress={() => setSeen(!seen)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: seen }}
            style={[styles.seen, seen && { borderColor: colors.green500, backgroundColor: colors.green100 }]}
          >
            <MaterialIcons name={seen ? 'check-box' : 'check-box-outline-blank'} size={34} color={seen ? colors.green700 : palette.textMuted} />
            <Txt size={17} weight="bold" style={{ flex: 1 }}>
              {t('book.confirm.seen')}
            </Txt>
            <SpeakButton textKey="book.confirm.seen" />
          </Pressable>

          {error && (
            <View style={styles.error}>
              <MaterialIcons name="error-outline" size={24} color={colors.red700} />
              <Txt size={15} weight="semibold" color={colors.red700} style={{ flex: 1 }}>
                {error}
              </Txt>
            </View>
          )}

          <BigButton label={t('book.confirm.save')} icon="save" disabled={!seen || reference.trim().length < 5} onPress={save} />
          <BigButton label={t('common.cancel')} tone="outline" onPress={() => setSavingTicket(false)} />
        </ScrollView>
      </KeyboardAvoidingView>
  );
}

function Label({ textKey }: { textKey: TextKey }) {
  const { t } = useApp();
  return (
    <View style={[shared.row, { marginBottom: -8 }]}>
      <Txt size={15} weight="semibold" color={palette.textMuted} style={{ flex: 1 }}>
        {t(textKey)}
      </Txt>
      <SpeakButton textKey={textKey} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { padding: 20, gap: 16, paddingBottom: 40 },
  input: {
    backgroundColor: palette.surface,
    borderWidth: 1.5,
    borderColor: palette.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    minHeight: 56,
    fontFamily: fonts.semibold,
    color: palette.text,
  },
  dateButton: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepper: { width: 72, minHeight: 60 },
  seen: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: palette.border,
    backgroundColor: palette.surface,
  },
  error: { flexDirection: 'row', gap: 8, alignItems: 'center', padding: 12, borderRadius: 12, backgroundColor: colors.red100 },
});
