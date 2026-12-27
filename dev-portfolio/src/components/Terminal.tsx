'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { drinkLink } from '@/data/links';
import { projects, type Project } from '@/data/projects';
import { prefersReducedMotion } from '@/lib/browser';

interface Line { text: string; typed?: boolean; href?: string }

const CHIPS = ['work with me', 'hire me', 'coffee', 'clear'];

const say = (...lines: string[]): Line[] => lines.map((text) => ({ text }));

const PITCH = say(
  'why you want me on your team:',
  '+ builder. i make the thing, not just talk about it',
  '+ team player. i made my whole team a secret santa site',
  '+ ideas person. i bring them, i draw them, i test them',
  '+ planner. it is all written down before i build',
  'sold? press hire me.',
);

/** A small working terminal. Type a command, or tap one of the buttons. */
export function Terminal({ active, onOpen }: { active: boolean; onOpen: (project: Project) => void }) {
  const [lines, setLines] = useState<Line[]>([{ text: 'work with me', typed: true }]);
  const [queue, setQueue] = useState<Line[]>(PITCH);
  const [value, setValue] = useState('');
  const screen = useRef<HTMLDivElement>(null);

  // Answers print one line at a time.
  useEffect(() => {
    if (!active || !queue.length) return;
    const timer = setTimeout(() => {
      setLines((old) => [...old, queue[0]].slice(-40));
      setQueue(queue.slice(1));
    }, prefersReducedMotion() ? 0 : 260);
    return () => clearTimeout(timer);
  }, [active, queue]);

  useEffect(() => {
    if (screen.current) screen.current.scrollTop = screen.current.scrollHeight;
  }, [lines]);

  function answer(command: string): Line[] {
    const [word, ...rest] = command.toLowerCase().split(/\s+/);
    if (word === 'work') return PITCH;
    if (word === 'hire' || word === 'sudo') {
      return [...say('good choice.', 'tell me what you need and what is slowing you down.'), { text: 'go to my contacts', href: '#home' }];
    }
    if (word === 'whoami') return say('lolia', 'builder of things', 'maker of stuff', 'constantly into whatever, whatever');
    if (word === 'coffee') {
      return [
        ...say('oh, you want to buy me a drink? how bold!', 'okay, here:'),
        drinkLink ? { text: 'pick a drink', href: drinkLink } : { text: '[link to buy lolia a drink]' },
        ...say('or are you here about work? press hire me.'),
      ];
    }
    if (word === 'open' || word === 'cd') {
      const name = rest.join('-').replace(/\/$/, '');
      const project = projects.find(({ slug }) => slug === name);
      if (!project) return say(name ? `no folder called ${name}.` : 'open what?', 'try open school-portal');
      onOpen(project);
      return say(`opening ${project.slug}...`);
    }
    return say(`${word}: never heard of it. tap a button below.`);
  }

  function run(command: string) {
    const text = command.trim();
    if (!text) return;
    if (text.toLowerCase() === 'clear') {
      setLines([]);
      setQueue([]);
      return;
    }
    // Anything still printing is finished first, so answers never mix.
    setLines((old) => [...old, ...queue, { text, typed: true }].slice(-40));
    setQueue(answer(text));
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    run(value);
    setValue('');
  }

  return (
    <div className="terminal">
      <div ref={screen} className="terminal-screen" role="log" aria-label="Terminal output" tabIndex={0}>
        {lines.map(({ text, typed, href }, i) => (
          <p key={i} data-typed={typed}>
            {href ? (
              <a href={href} {...(href.startsWith('#') ? {} : { target: '_blank', rel: 'noopener' })}>{text} →</a>
            ) : (
              text
            )}
          </p>
        ))}
      </div>
      <form onSubmit={submit}>
        <span aria-hidden="true">$</span>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-label="Type a command"
          placeholder="type here"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
        />
      </form>
      <div className="chips">
        {CHIPS.map((chip) => (
          <button key={chip} type="button" onClick={() => run(chip)}>{chip}</button>
        ))}
      </div>
    </div>
  );
}
