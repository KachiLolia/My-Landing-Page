'use client';

import { useState } from 'react';
import { Desk, type DeskProps } from '@/components/Desk';
import { Pet } from '@/components/Pet';
import { Pixel, type Bit } from '@/components/Pixel';
import { Window } from '@/components/Window';
import type { SpriteName } from '@/lib/sprites';

const BITS: Bit[] = [
  { name: 'window', x: 76, y: 58, scale: 8, move: 'still', wide: true },
  { name: 'picture', x: 62, y: 62, scale: 5, move: 'still', wide: true },
  { name: 'mug', x: 93, y: 12, scale: 4, wide: true },
];

const STEPS = [
  ['Describe the idea', 'I say it in plain words, get the whole idea out, then draw it.'],
  ['Flesh it out', 'What does it do? Who is it for? What will they do with it? I shape it around those people.'],
  ['Understand the logic', 'How will it work, step by step, and what will people do in it? I stop when there is nothing left to guess.'],
  ['Write the plan', 'Everything goes into documents: the tech side, the design side and the logic side.'],
  ['Build in stages', 'Small steps, in order. One stage at a time.'],
  ['Test, check, ship', 'I test it, check it again, then put it online.'],
];

const PRINCIPLES = [
  ['Draw it first', 'A sketch shows me what I have not thought about yet.'],
  ['Know who it is for', 'If I cannot say who will use it and why, it is not ready to build.'],
  ['Logic before code', 'I need to understand how it works before I decide how it looks.'],
  ['Leave nothing to guess', 'Every open question gets an answer before the build starts.'],
  ['Write it down', 'If it is not in a document, it is not decided.'],
  ['One stage at a time', 'Finish it, test it, then move on.'],
  ['Check, then ship', 'Nothing goes out just because it looks done.'],
];

const TOOLBOX = [
  ['build', 'Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Node.js'],
  ['database', 'Neon, Supabase, PostgreSQL'],
  ['automate', 'Make, n8n, Zapier, Claude'],
  ['payments', 'Paystack'],
  ['ship', 'Vercel, Railway'],
];

const REASONS: { icon: SpriteName; title: string; text: string }[] = [
  { icon: 'pill', title: 'i know real work', text: 'I am a pharmacist by day. I build for busy people, because I am one.' },
  { icon: 'cursor', title: 'i start with your problem', text: 'What is slow, what gets lost, what you are tired of doing by hand.' },
  { icon: 'floppy', title: 'you get it in writing', text: 'The logic, the design and the tech, planned in documents before I build.' },
  { icon: 'computer', title: 'you see it grow', text: 'I build in stages and test each one, so there is no big surprise at the end.' },
  { icon: 'heart', title: 'i am a team player', text: 'I share ideas, I listen, and I once built my team a Secret Santa site.' },
  { icon: 'gem', title: 'i finish things', text: 'My projects desktop is full of things I built. Open the folders and see.' },
];

export function OfficeDesk({ active }: DeskProps) {
  const [step, setStep] = useState(0);
  const [title, text] = STEPS[step];

  return (
    <Desk
      id="how-i-build"
      label="How I build"
      active={active}
      bits={BITS}
      floor={
        <>
          <div className="office-plants" aria-hidden="true">
            <Pixel name="plant" scale={5} />
            <Pixel name="plant" scale={5} />
          </div>
          <Pet
            label="Talk to the office duck"
            frames={['duck', 'duckStep']}
            rest="duck"
            says={['quack.', 'per my last quack', 'let us circle back', 'this could be an email']}
            active={active}
            start={40}
            scale={4}
          />
        </>
      }
    >
      <h1 className="sr-only">How I build</h1>
      <div className="office-grid">
        <Window title="method.ppt" className="office-method">
          <div className="slide" aria-live="polite">
            <span className="slide-number">{step + 1}</span>
            <div>
              <h3 className="big-title">{title}</h3>
              <p>{text}</p>
            </div>
          </div>
          {/* A snake that grows one step at a time and gets the apple at the end. */}
          <ol className="snake">
            {STEPS.map(([name], i) => (
              <li key={name}>
                <button
                  type="button"
                  data-part={i === step ? 'head' : i < step ? 'body' : i === STEPS.length - 1 ? 'apple' : undefined}
                  aria-label={`Step ${i + 1}: ${name}`}
                  aria-current={i === step ? 'step' : undefined}
                  onClick={() => setStep(i)}
                />
              </li>
            ))}
          </ol>
          <div className="flex items-center justify-between gap-2">
            <button type="button" className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>back</button>
            <span>{step === STEPS.length - 1 ? 'shipped!' : `step ${step + 1} of ${STEPS.length}`}</span>
            <button type="button" className="btn" onClick={() => setStep((step + 1) % STEPS.length)}>
              {step === STEPS.length - 1 ? 'restart' : 'next'}
            </button>
          </div>
        </Window>
        <Window title="principles.doc" accent="c" className="office-principles">
          <ul className="checks">
            {PRINCIPLES.map(([rule, why]) => (
              <li key={rule}>
                <span><strong>{rule}.</strong> {why}</span>
              </li>
            ))}
          </ul>
        </Window>
        <Window title="toolbox.xls" accent="c" className="office-toolbox">
          <table className="sheet">
            <tbody>
              {TOOLBOX.map(([group, tools], i) => (
                <tr key={group}>
                  <td aria-hidden="true">{i + 1}</td>
                  <th scope="row">{group}</th>
                  <td>{tools}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Window>
        <Window title="why-work-with-me.txt" className="office-why">
          <ul className="reasons">
            {REASONS.map(({ icon, title, text }) => (
              <li key={title}>
                <Pixel name={icon} scale={2} />
                <h3 className="lab">{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </Window>
      </div>
    </Desk>
  );
}
