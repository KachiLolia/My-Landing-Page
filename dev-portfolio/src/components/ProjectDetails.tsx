import type { Project } from '@/data/projects';
import { Popup } from './Popup';

const ASSETS = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/assets/projects`;

export function ProjectDetails({ project, onClose }: { project: Project; onClose: () => void }) {
  const { slug, title, status, url, screenshot, about, breakdown, tools, note, isSample } = project;

  const preview = (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`${ASSETS}/${screenshot}`} width={960} height={600} alt={`Screenshot of ${title}`} />
  );

  return (
    <Popup title={`${slug}.exe`} pill={status} wide onClose={onClose}>
      <h3 className="popup-title">
        {title} {isSample && <span className="pill">sample build</span>}
      </h3>
      <div className="details">
        <div className="flex flex-col gap-3">
          <div className="shot">
            <div className="chrome">
              <b /><b />
              <span>{url?.replace('https://', '') ?? 'private'}</span>
            </div>
            {url ? <a href={url} target="_blank" rel="noopener">{preview}</a> : preview}
          </div>
          {url && (
            <a className="btn" href={url} target="_blank" rel="noopener">
              {status === 'live demo' ? 'open the live demo' : 'open the site'} ↗
            </a>
          )}
          {note && <p className="note">{note}</p>}
        </div>
        <div className="flex flex-col gap-3">
          <div>
            <h4 className="lab">about</h4>
            <p>{about}</p>
          </div>
          <div>
            <h4 className="lab">how it works</h4>
            <ul>{breakdown.map((point) => <li key={point}>{point}</li>)}</ul>
          </div>
          <div>
            <h4 className="lab">tools</h4>
            <ul className="tags">{tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
          </div>
        </div>
      </div>
    </Popup>
  );
}
