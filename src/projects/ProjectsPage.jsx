import './projects.css';

const entries = [
  {
    view: 'recruiter',
    kicker: 'Work',
    title: 'Recruiter',
    body: 'A direct look at the work, how I think, and how to get in touch.',
    cta: 'Open recruiter',
    href: '/recruiter',
    accent: 'cyan',
  },
  {
    view: 'friend',
    kicker: 'Play',
    title: 'Friend',
    body: 'A short shelf of the games I have been spending time with.',
    cta: 'Open friend',
    href: '/friend',
    accent: 'gold',
  },
];

function openEntry(event, openView, view) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  openView(view);
}

function Arrow() {
  return (
    <svg className="proj-card__arrow" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
      <path
        d="M2 7h8.5M7.2 3.1 11.2 7l-4 3.9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ProjectsPage({ openView }) {
  return (
    <section className="route-frame route-frame--wide">
      <div className="route-frame__inner route-frame__inner--wide">
        <div className="proj">
          <p className="eyebrow">Projects</p>
          <h1>Work you can open.</h1>
          <p className="proj__intro">
            Two finished pages. One is the work. One is the games.
          </p>
          <div className="proj-board">
            {entries.map((entry) => (
              <article className={`proj-card proj-card--${entry.accent}`} key={entry.view}>
                <p className="proj-card__kicker">{entry.kicker}</p>
                <h2>{entry.title}</h2>
                <p>{entry.body}</p>
                <a
                  className="proj-card__cta"
                  href={entry.href}
                  onClick={(event) => openEntry(event, openView, entry.view)}
                >
                  {entry.cta}
                  <Arrow />
                </a>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
