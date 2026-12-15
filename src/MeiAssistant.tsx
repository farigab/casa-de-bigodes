import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

type MeiAction = 'idle' | 'roll' | 'jump' | 'sniff';

const actions: MeiAction[] = ['idle', 'sniff', 'idle', 'roll', 'jump'];

export function MeiAssistant() {
  const [action, setAction] = useState<MeiAction>('idle');
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      setAction('idle');
      return;
    }

    let timer = 0;
    let index = 0;
    const schedule = () => {
      timer = window.setTimeout(() => {
        setAction(actions[index++ % actions.length]);
        schedule();
      }, 2600 + Math.random() * 1600);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  return <span className={`mei-assistant mei-assistant--${action}`} role="img" aria-label="Mei, gata assistente">
    <span className="mei-assistant-sprite" aria-hidden="true" />
  </span>;
}
