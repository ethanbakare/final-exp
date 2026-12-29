import React from 'react';
import Link from 'next/link';
import { Phone, StatusIcons, type Picture } from '../shared/Phone';
import { Heading, Opening } from '../shared/Texts';
import { WorkPage } from '../shared/WorkPage';
import shared from '../shared/work.module.css';
import { trace } from '../texts/trace';
import { HardPhotos, Tests } from './HardPhotos';
import { LiveCard } from './LiveCard';
import { mono } from './mono';
import { PICTURES } from './pictures';
import { ReceiptPath } from './ReceiptPath';
import { WaysToAdd } from './WaysToAdd';
import s from './trace.module.css';

const { bank, ways, gap, photos, path, month, end, phoneClock } = trace;

export const TracePage: React.FC = () => (
  <WorkPage tabTitle={trace.tabTitle} className={`${s.page} ${mono.variable}`}>
    <LiveCard />
    <main className={shared.wide}>
      <Opening texts={trace.opening} />

      <section className={`${shared.row} ${s.bankRow}`}>
        <Heading title={bank.title} text={bank.text} narrow={false} />
        <div className={shared.panel}>
          <BankPhone />
          <div className={shared.note}>
            <small>{bank.noteSmall}</small>
            {bank.note}
          </div>
        </div>
      </section>

      <section>
        <Heading title={ways.title} text={ways.text} />
        <WaysToAdd />
        <p className={shared.caption}>{ways.caption}</p>
      </section>

      <section className={`${shared.row} ${shared.textFirst} ${s.bankRow}`}>
        <div className={shared.panel}>
          <Phone picture={gap.picture} folder={PICTURES} clock={phoneClock} paper="white" cut />
        </div>
        <Heading title={gap.title} text={gap.text} narrow={false} />
      </section>

      <section>
        <Heading title={photos.title} text={photos.text} />
        <HardPhotos />
        <Tests />
      </section>

      <section>
        <Heading title={path.title} text={path.text} />
        <ReceiptPath />
        <Phones phones={path.phones} className={s.short} />
      </section>

      <section>
        <Heading title={month.title} text={month.text} />
        <Phones phones={month.phones} className={s.high} />
      </section>
    </main>

    <section className={`${shared.wide} ${shared.end}`}>
      <Heading title={end.title} text={end.text} />
      <div className={`${shared.endStage} ${s.endStage}`}>
        <EndCard />
        <Link className={shared.go} href={end.link.href}>{end.link.text}</Link>
      </div>
    </section>
    <p className={shared.small}>{end.small}</p>
  </WorkPage>
);

/** Two phones beside each other, each with a line below it. */
const Phones: React.FC<{ phones: { picture: Picture; caption: string }[]; className: string }> = ({ phones, className }) => (
  <div className={`${shared.pair} ${className}`}>
    {phones.map((p) => (
      <div key={p.caption}>
        <div className={shared.panel}>
          <Phone picture={p.picture} folder={PICTURES} clock={phoneClock} paper="white" cut />
        </div>
        <p className={shared.caption}>{p.caption}</p>
      </div>
    ))}
  </div>
);

const BankPhone: React.FC = () => (
  <div className={s.bankPhone} role="img" aria-label={bank.phoneDescription}>
    <div className={s.bankScreen}>
      <div className={s.bankStatus}>
        {phoneClock}
        <StatusIcons tip />
      </div>
      <div className={s.bank}>
        <h4>{bank.account}</h4>
        {bank.payments.map((p) => (
          <div key={p.shop} className={s.payment}>
            <i style={{ background: p.colour }}>{p.letter}</i>
            <span>
              {p.shop}
              <small>{p.when}</small>
            </span>
            <em>{p.sum}</em>
          </div>
        ))}
      </div>
    </div>
  </div>
);

/** The demo's card once more, drawn, as a way in. The button below it is the same link. */
const EndCard: React.FC = () => (
  <Link className={s.cardLink} href={end.link.href} tabIndex={-1} aria-hidden="true">
    <div className={s.card}>
      <div className={s.cardTotal}>
        <span>{end.card.label}</span>
        <b>
          <i>{end.card.currency}</i>
          {end.card.sum}
        </b>
      </div>
      <div className={s.cardButtons}>
        <span>
          <svg width="17" height="17" viewBox="0 0 17 17" fill="none" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6.500V3.500a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v3M1 8.500h15M3 10.500v3a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2v-3" />
          </svg>
          {end.card.upload}
        </span>
        <span>
          <svg width="12" height="17" viewBox="0 0 12 17" fill="none" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round">
            <rect x="3.500" y="1" width="5" height="9" rx="2.500" fill="currentColor" />
            <path d="M1 8a5 5 0 0 0 10 0M6 13v3" />
          </svg>
          {end.card.speak}
        </span>
      </div>
    </div>
  </Link>
);
