import { useState } from 'react';
import { SectionHeader } from '../components/SectionHeader';
import { Tuner } from '../components/Tuner';
import { DEFAULT_TUNING_ID, INSTRUMENTS } from '../data/instruments';

export default function Instruments() {
  const [instrument] = INSTRUMENTS;
  const [tuningId, setTuningId] = useState<string>(DEFAULT_TUNING_ID);
  const tuning = instrument.tunings.find((t) => t.id === tuningId) ?? instrument.tunings[0];

  return (
    <>
      <SectionHeader />
      <Tuner key={tuning.id} name={instrument.name} tuning={tuning} />
      <section className="r-stack r-tunings" aria-labelledby="tuning-title">
        <h2 id="tuning-title" className="r-eyebrow">
          Afinación
        </h2>
        <div className="r-row">
          {instrument.tunings.map((t) => (
            <button
              key={t.id}
              type="button"
              className="r-chip"
              aria-pressed={t.id === tuning.id}
              onClick={() => setTuningId(t.id)}
            >
              {t.name}
            </button>
          ))}
        </div>
        <p className="r-muted">{tuning.hint}</p>
      </section>
    </>
  );
}
