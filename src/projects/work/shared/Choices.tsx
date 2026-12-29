import React from 'react';
import s from './work.module.css';

type Props<K extends string> = {
  name: string;
  options: readonly { id: K; button: string }[];
  chosen: K;
  onChoose: (id: K) => void;
  className?: string;
};

/** A row of buttons; the pressed one says what the panel shows. */
export function Choices<K extends string>({ name, options, chosen, onChoose, className = '' }: Props<K>) {
  return (
    <div className={`${s.choices} ${className}`} role="group" aria-label={name}>
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={o.id === chosen} onClick={() => onChoose(o.id)}>
          {o.button}
        </button>
      ))}
    </div>
  );
}
