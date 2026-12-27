'use client';

import { useEffect, useState } from 'react';
import { Desk, type DeskProps } from '@/components/Desk';
import { Folder } from '@/components/Folder';
import { Pet } from '@/components/Pet';
import { Pixel, type Bit } from '@/components/Pixel';
import { ProjectDetails } from '@/components/ProjectDetails';
import { Terminal } from '@/components/Terminal';
import { TooManyTabs } from '@/components/TooManyTabs';
import { Window } from '@/components/Window';
import { projects, type Project } from '@/data/projects';

const BITS: Bit[] = [
  { name: 'disc', x: 93, y: 9, scale: 5, move: 'spin' },
  { name: 'disc', x: 2, y: 72, scale: 4, move: 'spin', wide: true },
  { name: 'star', x: 50, y: 9, move: 'twinkle' },
  { name: 'star', x: 4, y: 30, scale: 2, move: 'twinkle' },
  { name: 'star', x: 96, y: 55, move: 'twinkle' },
  { name: 'star', x: 30, y: 84, scale: 4, move: 'twinkle' },
  { name: 'heart', x: 62, y: 86, scale: 3 },
  { name: 'heart', x: 3, y: 12, scale: 4, wide: true },
  { name: 'floppy', x: 1, y: 48, scale: 4, wide: true },
  { name: 'floppy', x: 95, y: 80, scale: 3, wide: true },
  { name: 'cursor', x: 47, y: 80, scale: 3, wide: true },
  { name: 'cursor', x: 90, y: 40, scale: 2, wide: true },
];

export function ProjectsDesk({ active }: DeskProps) {
  const [open, setOpen] = useState<Project | null>(null);

  // Sliding to another desktop closes whatever was open here.
  useEffect(() => {
    if (!active) setOpen(null);
  }, [active]);

  return (
    <Desk
      id="projects"
      label="Projects"
      active={active}
      bits={BITS}
      floor={
        <>
          <Pet
            label="Say hello to the robot"
            frames={['robot', 'robotStep']}
            rest="robot"
            says={['beep boop', 'open a folder', '0 bugs found', 'compiling...']}
            active={active}
            start={60}
            scale={4}
          />
          <Pet
            label="Wave at the alien"
            frames={['ufo', 'ufoBlink']}
            rest="ufo"
            says={['take me to your code', 'we come in peace', 'nice folders', 'who is the conductor?']}
            active={active}
            start={25}
            flies
          />
        </>
      }
    >
      <h1 className="sr-only">Projects</h1>
      <div className="projects-grid">
        <div className="ticker" aria-hidden="true">
          <p>
            {[...projects, ...projects].map(({ slug, icon }, i) => (
              <span key={i}>
                <Pixel name={icon} scale={1} /> {slug}
              </span>
            ))}
          </p>
        </div>
        <ul className="folders">
          {projects.map((project, i) => (
            <li key={project.slug}>
              <Folder name={project.slug} icon={project.icon} alt={i % 2 === 1} onOpen={() => setOpen(project)} />
            </li>
          ))}
        </ul>
        <div className="projects-side">
          <Window title="work-with-me.exe" accent="c">
            <Terminal active={active} onOpen={setOpen} />
          </Window>
          <Window title="system-status.sys" className="projects-status">
            <dl className="meters">
              {['ideas', 'tabs open', 'coffee'].map((name) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd aria-hidden="true" />
                </div>
              ))}
            </dl>
          </Window>
          <Window title="error.exe" accent="c" className="projects-error">
            <TooManyTabs />
          </Window>
        </div>
      </div>
      {open && <ProjectDetails project={open} onClose={() => setOpen(null)} />}
    </Desk>
  );
}
