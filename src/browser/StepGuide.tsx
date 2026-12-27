import CalendarMonthRounded from '@mui/icons-material/CalendarMonthRounded';
import ConfirmationNumberRounded from '@mui/icons-material/ConfirmationNumberRounded';
import ExtensionRounded from '@mui/icons-material/ExtensionRounded';
import FactCheckRounded from '@mui/icons-material/FactCheckRounded';
import GroupsRounded from '@mui/icons-material/GroupsRounded';
import LoginRounded from '@mui/icons-material/LoginRounded';
import PaymentsRounded from '@mui/icons-material/PaymentsRounded';
import ScheduleRounded from '@mui/icons-material/ScheduleRounded';
import { ButtonBase, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import type { BookingStage } from '../types';
import { GUIDED_STAGES } from '../types/booking';
import { SpeakButton } from '../components/SpeakButton';
import { useApp } from '../lib/app-state';

export const STAGE_ICONS: Partial<Record<BookingStage, ReactNode>> = {
  LOGIN_REQUIRED: <LoginRounded />,
  VERIFICATION_REQUIRED: <ExtensionRounded />,
  DATE_SELECTION: <CalendarMonthRounded />,
  SLOT_SELECTION: <ScheduleRounded />,
  PILGRIM_SELECTION: <GroupsRounded />,
  REVIEW: <FactCheckRounded />,
  CONFIRMATION_PENDING: <PaymentsRounded />,
  CONFIRMED: <ConfirmationNumberRounded />,
};

/** Lets people mark where they are on the official site, with a picture and a spoken label for each step. */
export function StepGuide() {
  const { api, booking, setBooking, setSection, say, t, notify } = useApp();
  const current = booking?.stage ?? 'NOT_STARTED';
  const currentIndex = GUIDED_STAGES.indexOf(current);

  const choose = async (stage: BookingStage) => {
    say(`stage.${stage}`);
    if (stage === 'CONFIRMED' && !booking?.confirmations.length) {
      setSection('booking');
      return;
    }
    try {
      setBooking(await api.booking.updateChecklist({ stage }));
    } catch {
      notify('Could not save this step.');
    }
  };

  return (
    <Stack
      direction="row"
     
      spacing={1}
      sx={{ alignItems: 'center', px: 2, py: 1, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper', overflowX: 'auto', flexShrink: 0 }}
    >
      <Stack direction="row" sx={{ alignItems: 'center', pr: 1, flexShrink: 0 }}>
        <Typography noWrap sx={{ fontWeight: 700 }}>
          {t('step.title')}
        </Typography>
        <SpeakButton textKey="step.title" size="small" />
      </Stack>
      {GUIDED_STAGES.map((stage, index) => {
        const active = stage === current;
        const done = currentIndex > index;
        return (
          <ButtonBase
            key={stage}
            onClick={() => void choose(stage)}
            aria-pressed={active}
            sx={{
              flexDirection: 'column',
              gap: 0.5,
              minWidth: 92,
              px: 1,
              py: 0.75,
              borderRadius: 2,
              border: 1,
              flexShrink: 0,
              borderColor: active ? 'secondary.main' : 'divider',
              bgcolor: active ? 'secondary.main' : 'transparent',
              color: active ? 'secondary.contrastText' : done ? 'success.main' : 'text.secondary',
              transition: 'all 150ms',
              '&:hover': { borderColor: 'secondary.main', color: active ? 'secondary.contrastText' : 'text.primary' },
              '& svg': { fontSize: 26 },
            }}
          >
            {STAGE_ICONS[stage]}
            <Typography variant="caption" noWrap sx={{ fontWeight: 600 }}>
              {index + 1}. {t(`stage.${stage}`)}
            </Typography>
          </ButtonBase>
        );
      })}
    </Stack>
  );
}
