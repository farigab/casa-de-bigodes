import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

type MeiAction = 'idle' | 'roll' | 'reach' | 'sniff';

const actions: MeiAction[] = ['idle', 'sniff', 'idle', 'roll', 'reach'];

export function MeiAssistant() {
  const [action, setAction] = useState<MeiAction>('idle');
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      setAction('idle');
      return;
    }

    let timer = 0;
    let settleTimer = 0;
    let index = 0;
    const schedule = () => {
      timer = window.setTimeout(() => {
        const nextAction = actions[index++ % actions.length];
        setAction(nextAction);
        window.clearTimeout(settleTimer);
        if (nextAction === 'reach') {
          settleTimer = window.setTimeout(() => setAction('idle'), 1500);
        }
        schedule();
      }, 2600 + Math.random() * 1600);
    };
    schedule();
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(settleTimer);
    };
  }, [reducedMotion]);

  return <span className={`mei-assistant mei-assistant--${action}`} role="img" aria-label="Mei, gata assistente">
    <span className="mei-assistant-sprite" aria-hidden="true" />
  </span>;
}
