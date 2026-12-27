import { useState, useTransition } from 'react';
import { toast } from 'sonner';

import {
  connectMessengerPage,
  disconnectMessengerPage,
  saveMessengerAnswers,
  saveMessengerHandover,
  switchMessengerBot,
} from '@/actions/messenger';
import type { ActionFailure } from '@/types/action';
import type { MessengerAnswers, MessengerConnectForm, MessengerHandover } from '@/types/messenger';

export type SetupStep = 1 | 2 | 3 | 4;

type View = { kind: 'setup' | 'edit'; step: SetupStep } | { kind: 'overview' };

const OVERVIEW: View = { kind: 'overview' };
const FIRST_STEP: View = { kind: 'setup', step: 1 };

export const useMessengerSetup = (isConnected: boolean) => {
  const [openView, setOpenView] = useState<View>(isConnected ? OVERVIEW : FIRST_STEP);
  const [hasMoved, setHasMoved] = useState(false);
  const [failure, setFailure] = useState<ActionFailure | null>(null);
  const [isPending, startTransition] = useTransition();
  const view = isConnected ? openView : FIRST_STEP;

  const show = (next: View) => {
    setHasMoved(true);
    setFailure(null);
    setOpenView(next);
  };

  const run = (write: () => Promise<ActionFailure | null>, onSaved: () => void) =>
    startTransition(async () => {
      const nextFailure = await write();

      setFailure(nextFailure);

      if (!nextFailure) onSaved();
    });

  const showSaved = (nextStep: SetupStep) => {
    if (view.kind === 'setup') {
      show({ kind: 'setup', step: nextStep });
      return;
    }

    show(OVERVIEW);
    toast.success('Bot settings saved');
  };

  return {
    view,
    hasMoved,
    failure,
    isPending,
    goToStep: (step: SetupStep) => show({ kind: 'setup', step }),
    startEdit: (step: SetupStep) => show({ kind: 'edit', step }),
    showOverview: () => show(OVERVIEW),
    clearFailure: () => setFailure(null),
    connect: (page: MessengerConnectForm) =>
      run(
        () => connectMessengerPage(page),
        () => {
          show({ kind: 'setup', step: 2 });
          toast.success(`${page.page_name} saved`, { description: 'The bot is off until you test it and turn it on.' });
        },
      ),
    saveAnswers: (answers: MessengerAnswers) => run(() => saveMessengerAnswers(answers), () => showSaved(3)),
    saveHandover: (handover: MessengerHandover) => run(() => saveMessengerHandover(handover), () => showSaved(4)),
    turnOn: () =>
      run(
        () => switchMessengerBot(true),
        () => {
          show(OVERVIEW);
          toast.success('The bot is on');
        },
      ),
    toggleBot: (isEnabled: boolean) =>
      startTransition(async () => {
        const nextFailure = await switchMessengerBot(isEnabled);

        if (nextFailure) {
          toast.error(isEnabled ? "Couldn't turn on the bot" : "Couldn't turn off the bot", {
            description: nextFailure.error,
            duration: Infinity,
          });
          return;
        }

        toast.success(isEnabled ? 'The bot is on' : 'The bot is off');
      }),
    disconnect: (pageName: string, password: string) =>
      run(
        () => disconnectMessengerPage({ password }),
        () => {
          show(FIRST_STEP);
          toast.success(`${pageName} disconnected`, { description: 'Your settings are kept if you connect again.' });
        },
      ),
  };
};
