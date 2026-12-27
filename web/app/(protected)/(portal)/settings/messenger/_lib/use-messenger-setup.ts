'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { SAMPLE_TODAY } from '@/lib/format';
import type { MessengerSettings } from '@/types/messenger';

export type SetupStep = 1 | 2 | 3 | 4;

type View = { kind: 'setup' | 'edit'; step: SetupStep } | { kind: 'overview' };

export const useMessengerSetup = (initialSettings: MessengerSettings, pageName: string) => {
  const [settings, setSettings] = useState(initialSettings);
  const [draft, setDraft] = useState(initialSettings);
  const [view, setView] = useState<View>({ kind: 'setup', step: 1 });
  const [isOn, setIsOn] = useState(false);
  const [testedOn, setTestedOn] = useState<string>();
  const [hasMoved, setHasMoved] = useState(false);

  const show = (next: View) => {
    setHasMoved(true);
    setView(next);
  };

  const finish = (shouldTurnOn: boolean) => {
    setSettings(draft);
    setIsOn(shouldTurnOn);
    show({ kind: 'overview' });

    if (shouldTurnOn) {
      toast.success('The bot is on', { description: 'Sample data. Nothing is sent to Facebook.' });
      return;
    }

    toast.info('The bot is still off', { description: 'Turn it on here when you are ready.' });
  };

  return {
    settings,
    draft,
    view,
    isOn,
    testedOn,
    hasMoved,
    changeDraft: (change: Partial<MessengerSettings>) => setDraft((current) => ({ ...current, ...change })),
    goToStep: (step: SetupStep) => show({ kind: 'setup', step }),
    connect: () => {
      show({ kind: 'setup', step: 2 });
      toast.success(`${pageName} connected`, { description: 'Sample data. Nothing was sent to Facebook.' });
    },
    finish,
    startEdit: (step: SetupStep) => {
      setDraft(settings);
      show({ kind: 'edit', step });
    },
    cancelEdit: () => {
      setDraft(settings);
      show({ kind: 'overview' });
    },
    saveEdit: () => {
      setSettings(draft);
      show({ kind: 'overview' });
      toast.success('Bot settings saved');
    },
    markTested: () => setTestedOn(SAMPLE_TODAY),
    toggleBot: (next: boolean) => {
      setIsOn(next);
      toast.success(next ? 'The bot is on' : 'The bot is off', {
        description: next ? 'It answers new messages.' : 'Staff answer everything from the Facebook Page inbox.',
      });
    },
    disconnect: () => {
      setIsOn(false);
      setDraft(settings);
      show({ kind: 'setup', step: 1 });
      toast.success(`${pageName} disconnected`, { description: 'Your settings are kept if you connect again.' });
    },
  };
};
