import { Contact } from '@/components/Contact';
import { Desk, type DeskProps } from '@/components/Desk';
import { Pet } from '@/components/Pet';
import { Pixel, type Bit } from '@/components/Pixel';
import { Portrait } from '@/components/Portrait';
import { Window } from '@/components/Window';
import type { SpriteName } from '@/lib/sprites';

const BITS: Bit[] = [
  { name: 'cloud', x: 3, y: 7, scale: 6, move: 'drift' },
  { name: 'cloud', x: 70, y: 3, scale: 8, move: 'drift' },
  { name: 'cloud', x: 40, y: 72, scale: 7, move: 'drift' },
  { name: 'star', x: 8, y: 40, move: 'twinkle' },
  { name: 'star', x: 92, y: 36, scale: 4, move: 'twinkle' },
  { name: 'star', x: 52, y: 4, scale: 2, move: 'twinkle' },
  { name: 'heart', x: 88, y: 14, scale: 4 },
  { name: 'heart', x: 4, y: 78, scale: 3, wide: true },
  { name: 'butterfly', x: 24, y: 6, scale: 3, wide: true },
  { name: 'mug', x: 94, y: 70, scale: 4, wide: true },
];

const JOURNEY: { when: string; icon: SpriteName; title: string; text: string }[] = [
  {
    when: '2012 to 2018',
    icon: 'cap',
    title: 'baby techie',
    text: 'Secondary school, and already into tech. I built my first website in JSS2. It was very static and very ugly. By senior secondary I was head of the computer science club.',
  },
  {
    when: '2020',
    icon: 'computer',
    title: 'lockdown',
    text: 'While the world was panicking and Nigerians were bathing with salt and lemon for some reason, I was learning full stack development. Three whole months of it, before I realised I was not really into it and pivoted.',
  },
  {
    when: '2021 to 2024',
    icon: 'floppy',
    title: 'data science, on and off',
    text: 'Python and Excel, in the middle of pharmacy school. This was the hardest period of my life. I would learn something, leave it, come back and find I had forgotten it all. Then I took a break.',
  },
  {
    when: '2025',
    icon: 'mug',
    title: 'the way back',
    text: 'I came back as a virtual assistant. After a while, managing calendars and emails got kind of boring. I wanted a lot more tech in it.',
  },
  {
    when: 'then',
    icon: 'robot',
    title: 'ai automation',
    text: 'So I went into automation, building with Make, Zapier and n8n. Anything I felt would make life easier.',
  },
  {
    when: '2026',
    icon: 'heart',
    title: 'back to building',
    text: 'Automation led me right back to building. I realised I want to make products that people can use for their businesses.',
  },
  {
    when: 'right now',
    icon: 'star',
    title: 'ai development',
    text: 'Learning to build software with AI working inside it. This is the part I am in the middle of.',
  },
];

export function HomeDesk({ active }: DeskProps) {
  return (
    <Desk
      id="home"
      label="Home"
      active={active}
      bits={BITS}
      floor={
        <>
          <div className="flowers" aria-hidden="true">
            {[4, 13, 31, 48, 66, 79, 93].map((x, i) => (
              <span key={x} style={{ left: `${x}%`, animationDelay: `${-i * 0.6}s` }}>
                <Pixel name="flower" scale={i % 2 ? 3 : 4} />
              </span>
            ))}
          </div>
          <Pet
            label="Pet the cat"
            frames={['catWalkA', 'catWalkB']}
            rest="catSit"
            says={['meow', 'hi, visitor', 'purrrr', 'feed me']}
            active={active}
          />
        </>
      }
    >
      <div className="home-grid">
        <Window title="hi.exe" className="home-main">
          <div className="hero">
            <Portrait />
            <div className="hero-text">
              <h1 className="big-title">
                <small>hi, i&apos;m</small> Lolia
              </h1>
              <p>
                I&apos;m a pharmacist by day, but when I&apos;m not fighting crime, I build management software for
                businesses.
              </p>
              <p>
                I have been into tech since secondary school, where I made one completely hideous website and got
                absolutely hooked. Now I build software people can use to run their businesses.
              </p>
              <p>
                My ideas come from real life: things people need, and every time someone says &ldquo;I should have a
                software for this&rdquo;. I hate manual processes. It is 2026, and work should be digital, so it is
                transparent, accurate, quick to do and easy to find again.
              </p>
              <a className="btn" href="#projects">see some of my projects</a>
            </div>
          </div>
        </Window>
        <Window title="contact.me" accent="c" className="home-contact">
          <Contact />
        </Window>
        <Window title="learning.txt" accent="c" className="home-learning">
          <p>Right now: <strong>AI development</strong>. That means learning to:</p>
          <ul className="checks">
            <li>put AI inside real software</li>
            <li>connect it to the tools a business already uses</li>
            <li>have it do tasks, not just chat</li>
            <li>test it, so people can trust it</li>
          </ul>
        </Window>
      </div>
      <Window title="my-journey.txt" className="home-journey">
        <ol className="journey">
          {JOURNEY.map(({ when, icon, title, text }) => (
            <li key={title}>
              <Pixel name={icon} scale={2} />
              <span className="pill">{when}</span>
              <h3 className="lab">{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </Window>
    </Desk>
  );
}
