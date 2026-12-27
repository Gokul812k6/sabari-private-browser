import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { cancelAlarm, ensureAlarmPermission, scheduleAlarm } from '../alarms';
import { useApp } from '../app-state';
import { BigButton, Card, IconButton, Notice, SectionTitle, SpeakButton, Txt } from '../components';
import { formatDateTime } from '../dates';
import { colors, fonts, palette, shared } from '../theme';

function nextHour(): Date {
  const d = new Date(Date.now() + 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  return d;
}

export function RemindersScreen() {
  const { stores, reminders, setReminders, t, size } = useApp();
  const [title, setTitle] = useState('');
  const [when, setWhen] = useState(nextHour);
  const [error, setError] = useState<string | null>(null);
  const [alarmsOff, setAlarmsOff] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const past = stores.reminders.list().filter((r) => !r.fired && r.at <= Date.now()).map((r) => r.id);
    if (past.length) setReminders(stores.reminders.markFired(past));
  }, [stores, setReminders]);

  const pick = (mode: 'date' | 'time') =>
    DateTimePickerAndroid.open({
      value: when,
      mode,
      minimumDate: mode === 'date' ? new Date() : undefined,
      onValueChange: (_e, picked) => {
        const next = new Date(when);
        if (mode === 'date') next.setFullYear(picked.getFullYear(), picked.getMonth(), picked.getDate());
        else next.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
        setWhen(next);
      },
    });

  const add = async () => {
    setError(null);
    let list;
    try {
      list = stores.reminders.create({ title: title.trim() || t('rem.title'), at: when.getTime() });
    } catch (e) {
      setError(e instanceof Error ? e.message : t('err.other'));
      return;
    }
    setReminders(list);
    setTitle('');
    const created = list.find((r) => r.at === when.getTime() && !r.fired);
    try {
      const allowed = await ensureAlarmPermission();
      setAlarmsOff(!allowed);
      if (allowed && created) await scheduleAlarm(created, t('dash.welcome'));
    } catch {
      setAlarmsOff(true);
    }
  };

  const remove = (id: string) => {
    void cancelAlarm(id).catch(() => undefined);
    setReminders(stores.reminders.remove(id));
  };

  const upcoming = reminders.filter((r) => !r.fired && r.at > now);
  const done = reminders.filter((r) => r.fired || r.at <= now);

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <Notice textKey="m.remHelp" icon="alarm" />
      <Card>
        <SectionTitle textKey="rem.what" />
        <TextInput
          value={title}
          onChangeText={setTitle}
          maxLength={120}
          placeholder={t('rem.title')}
          placeholderTextColor={colors.charcoal400}
          style={[styles.input, { fontSize: size(18) }]}
        />
        <SectionTitle textKey="rem.when" />
        <View style={shared.row}>
          <Pressable style={({ pressed }) => [styles.input, styles.pick, pressed && { opacity: 0.7 }]} onPress={() => pick('date')}>
            <MaterialIcons name="calendar-month" size={24} color={palette.accent} />
            <Txt size={15} weight="semibold">
              {when.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </Txt>
          </Pressable>
          <Pressable style={({ pressed }) => [styles.input, styles.pick, pressed && { opacity: 0.7 }]} onPress={() => pick('time')}>
            <MaterialIcons name="schedule" size={24} color={palette.accent} />
            <Txt size={15} weight="semibold">
              {when.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
            </Txt>
          </Pressable>
        </View>
        {error && (
          <Txt size={15} weight="semibold" color={colors.red700}>
            {error}
          </Txt>
        )}
        <BigButton label={t('rem.add')} icon="alarm-add" onPress={() => void add()} />
        {alarmsOff && <Notice textKey="m.notifyOff" tone="warning" icon="notifications-off" />}
      </Card>

      <Card>
        <SectionTitle textKey="rem.upcoming" />
        {upcoming.length === 0 && <Txt color={palette.textMuted}>{t('rem.none')}</Txt>}
        {upcoming.map((r) => (
          <View key={r.id} style={styles.item}>
            <MaterialIcons name="alarm" size={30} color={palette.accent} />
            <View style={{ flex: 1 }}>
              <Txt size={17} weight="bold">
                {r.title}
              </Txt>
              <Txt size={15} color={palette.textMuted}>
                {formatDateTime(r.at)}
              </Txt>
            </View>
            <IconButton icon="delete-outline" label={t('common.delete')} color={colors.red700} onPress={() => remove(r.id)} />
          </View>
        ))}
      </Card>

      {done.length > 0 && (
        <Card>
          <View style={shared.row}>
            <Txt size={19} weight="bold" style={{ flex: 1 }}>
              {t('rem.done')}
            </Txt>
            <SpeakButton textKey="rem.done" />
          </View>
          {done.map((r) => (
            <View key={r.id} style={[styles.item, { opacity: 0.7 }]}>
              <MaterialIcons name="alarm-on" size={28} color={colors.green700} />
              <View style={{ flex: 1 }}>
                <Txt size={16} weight="semibold">
                  {r.title}
                </Txt>
                <Txt size={14} color={palette.textMuted}>
                  {formatDateTime(r.at)}
                </Txt>
              </View>
              <IconButton icon="delete-outline" label={t('common.delete')} color={colors.red700} onPress={() => remove(r.id)} />
            </View>
          ))}
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, gap: 16, paddingBottom: 32 },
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
  pick: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12, backgroundColor: palette.background },
});
