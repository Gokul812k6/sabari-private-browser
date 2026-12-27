import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { CHECKLIST_KEYS } from '../../shared/src/types';
import { checklistProgress } from '../../shared/src/types/booking';
import { MAX_PILGRIMS } from '../../shared/src/types/schemas';
import { useApp } from '../app-state';
import { BigButton, Card, IconButton, Notice, SectionTitle, SpeakButton, Txt } from '../components';
import { formatDate, toIsoDate } from '../dates';
import { colors, palette, shared } from '../theme';
import { STAGE_ICONS } from './StepStrip';

type DateList = 'preferred' | 'alternative';

export function BookingScreen() {
  const { stores, booking, setBooking, t, say, setSavingTicket } = useApp();
  const progress = checklistProgress(booking);

  const pickDate = (list: DateList) => {
    DateTimePickerAndroid.open({
      value: new Date(),
      mode: 'date',
      minimumDate: new Date(),
      onValueChange: (_event, date) => {
        const iso = toIsoDate(date);
        const preferred = list === 'preferred' ? [...booking.preferredDates, iso] : booking.preferredDates;
        const alternative = list === 'alternative' ? [...booking.alternativeDates, iso] : booking.alternativeDates;
        try {
          setBooking(stores.booking.savePreferredDates({ preferred: preferred.slice(0, 10), alternative: alternative.slice(0, 10) }));
        } catch {
          Alert.alert(t('book.dates'));
        }
      },
    });
  };

  const removeDate = (list: DateList, date: string) => {
    setBooking(
      stores.booking.savePreferredDates({
        preferred: booking.preferredDates.filter((d) => list !== 'preferred' || d !== date),
        alternative: booking.alternativeDates.filter((d) => list !== 'alternative' || d !== date),
      }),
    );
  };

  const confirmDelete = (id: string, reference: string) => {
    Alert.alert(t('common.delete'), reference, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => setBooking(stores.booking.removeConfirmation(id)) },
    ]);
  };

  const dateRow = (list: DateList, labelKey: 'book.preferred' | 'book.alternative', dates: string[]) => (
    <View style={{ gap: 8 }}>
      <View style={shared.row}>
        <Txt size={15} weight="semibold" color={palette.textMuted} style={{ flex: 1 }}>
          {t(labelKey)}
        </Txt>
        <SpeakButton textKey={labelKey} />
      </View>
      <View style={styles.chips}>
        {dates.map((date) => (
          <View key={date} style={styles.chip}>
            <Txt size={15} weight="semibold">
              {formatDate(date)}
            </Txt>
            <Pressable onPress={() => removeDate(list, date)} accessibilityLabel={`${t('m.remove')} ${date}`} hitSlop={10}>
              <MaterialIcons name="close" size={20} color={palette.textMuted} />
            </Pressable>
          </View>
        ))}
        <Pressable
          onPress={() => pickDate(list)}
          style={({ pressed }) => [styles.chip, styles.addChip, pressed && { opacity: 0.7 }]}
          accessibilityRole="button"
        >
          <MaterialIcons name="add" size={20} color={palette.accent} />
          <Txt size={15} weight="bold" color={palette.accent}>
            {t('book.addDate')}
          </Txt>
        </Pressable>
      </View>
    </View>
  );

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Card style={{ backgroundColor: palette.accentSoft, borderColor: palette.accentSoft }}>
        <View style={shared.row}>
          <MaterialIcons name={STAGE_ICONS[booking.stage] ?? 'flag'} size={36} color={palette.accent} />
          <View style={{ flex: 1 }}>
            <Txt size={14} color={palette.textMuted}>
              {t('dash.stage')}
            </Txt>
            <Txt size={22} weight="bold">
              {t(`stage.${booking.stage}`)}
            </Txt>
          </View>
          <SpeakButton textKey={`stage.${booking.stage}`} />
        </View>
      </Card>

      <Card>
        <SectionTitle textKey="book.saved" />
        {booking.confirmations.length === 0 ? (
          <Txt color={palette.textMuted}>{t('dash.noTickets')}</Txt>
        ) : (
          booking.confirmations.map((c) => (
            <View key={c.id} style={styles.ticket}>
              <MaterialIcons name="confirmation-number" size={32} color={colors.green700} />
              <View style={{ flex: 1 }}>
                <Txt size={18} weight="bold" color={colors.green700}>
                  {c.reference}
                </Txt>
                <Txt size={14}>{formatDate(c.darshanDate)}</Txt>
                <Txt size={14}>{`${t('book.pilgrims')}: ${c.pilgrims}`}</Txt>
                {c.note ? (
                  <Txt size={14} color={palette.textMuted}>
                    {c.note}
                  </Txt>
                ) : null}
              </View>
              <IconButton icon="delete-outline" label={t('common.delete')} color={colors.red700} onPress={() => confirmDelete(c.id, c.reference)} />
            </View>
          ))
        )}
        <BigButton label={t('book.confirm.title')} icon="add-task" onPress={() => setSavingTicket(true)} />
        <Notice textKey="m.downloads" icon="download" />
      </Card>

      <Card>
        <SectionTitle textKey="book.pilgrims" />
        <View style={[shared.row, { justifyContent: 'center', gap: 24 }]}>
          <BigButton
            label="−"
            tone="outline"
            disabled={booking.pilgrims <= 1}
            onPress={() => setBooking(stores.booking.update({ pilgrims: booking.pilgrims - 1 }))}
            style={styles.stepper}
          />
          <Txt size={36} weight="bold">
            {booking.pilgrims}
          </Txt>
          <BigButton
            label="+"
            tone="outline"
            disabled={booking.pilgrims >= MAX_PILGRIMS}
            onPress={() => setBooking(stores.booking.update({ pilgrims: booking.pilgrims + 1 }))}
            style={styles.stepper}
          />
        </View>
      </Card>

      <Card>
        <SectionTitle textKey="book.dates" />
        {dateRow('preferred', 'book.preferred', booking.preferredDates)}
        {dateRow('alternative', 'book.alternative', booking.alternativeDates)}
      </Card>

      <Card>
        <View style={shared.row}>
          <Txt size={19} weight="bold" style={{ flex: 1 }}>
            {`${t('book.checklist')}  ${progress.done}/${progress.total}`}
          </Txt>
          <SpeakButton textKey="book.checklist" />
        </View>
        {CHECKLIST_KEYS.map((key) => {
          const done = booking.checklist[key];
          return (
            <Pressable
              key={key}
              onPress={() => {
                if (!done) say(`check.${key}`);
                setBooking(stores.booking.update({ checklist: { [key]: !done } }));
              }}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done }}
              style={({ pressed }) => [styles.check, done && styles.checkDone, pressed && { opacity: 0.8 }]}
            >
              <MaterialIcons name={done ? 'check-box' : 'check-box-outline-blank'} size={32} color={done ? colors.green700 : palette.textMuted} />
              <Txt size={16} weight="semibold" style={{ flex: 1 }}>
                {t(`check.${key}`)}
              </Txt>
              <SpeakButton textKey={`check.${key}`} />
            </Pressable>
          );
        })}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, gap: 16, paddingBottom: 32 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.background,
    paddingHorizontal: 16,
    minHeight: 48,
  },
  addChip: { borderColor: palette.accent, borderStyle: 'dashed', backgroundColor: palette.surface },
  ticket: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.green100,
  },
  stepper: { width: 72, minHeight: 64 },
  check: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 60,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
  },
  checkDone: { backgroundColor: colors.green100, borderColor: colors.green100 },
});
