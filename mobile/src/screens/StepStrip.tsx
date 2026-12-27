import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { BookingStage } from '../../shared/src/types';
import { GUIDED_STAGES } from '../../shared/src/types/booking';
import { useApp } from '../app-state';
import { SpeakButton, Txt, type IconName } from '../components';
import { colors, palette } from '../theme';

export const STAGE_ICONS: Partial<Record<BookingStage, IconName>> = {
  LOGIN_REQUIRED: 'login',
  VERIFICATION_REQUIRED: 'extension',
  DATE_SELECTION: 'calendar-month',
  SLOT_SELECTION: 'schedule',
  PILGRIM_SELECTION: 'groups',
  REVIEW: 'fact-check',
  CONFIRMATION_PENDING: 'payments',
  CONFIRMED: 'confirmation-number',
};

/** Lets people mark where they are on the official site, with a picture and a spoken label for each step. */
export function StepStrip() {
  const { stores, booking, setBooking, say, t, setTab, setSavingTicket } = useApp();
  const currentIndex = GUIDED_STAGES.indexOf(booking.stage);

  const choose = (stage: BookingStage) => {
    say(`stage.${stage}`);
    if (stage === 'CONFIRMED' && booking.confirmations.length === 0) {
      setTab('booking');
      setSavingTicket(true);
      return;
    }
    setBooking(stores.booking.update({ stage }));
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Txt size={15} weight="bold" style={{ flex: 1 }}>
          {t('step.title')}
        </Txt>
        <SpeakButton textKey="step.title" />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {GUIDED_STAGES.map((stage, index) => {
          const active = stage === booking.stage;
          const done = currentIndex > index;
          const fg = active ? colors.white : done ? colors.green700 : palette.textMuted;
          return (
            <Pressable
              key={stage}
              onPress={() => choose(stage)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={t(`stage.${stage}`)}
              style={({ pressed }) => [
                styles.step,
                active && { backgroundColor: palette.accent, borderColor: palette.accent },
                done && !active && { borderColor: colors.green500, backgroundColor: colors.green100 },
                pressed && { opacity: 0.75 },
              ]}
            >
              <MaterialIcons name={done && !active ? 'check-circle' : STAGE_ICONS[stage] ?? 'help'} size={28} color={fg} />
              <Txt size={12} weight="semibold" color={fg} lines={2} style={{ textAlign: 'center' }}>
                {`${index + 1}. ${t(`stage.${stage}`)}`}
              </Txt>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: palette.surface, borderBottomWidth: 1, borderColor: palette.border, paddingBottom: 8 },
  header: { flexDirection: 'row', alignItems: 'center', paddingLeft: 16, paddingRight: 8 },
  row: { paddingHorizontal: 12, gap: 8 },
  step: {
    width: 88,
    minHeight: 76,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 6,
  },
});
