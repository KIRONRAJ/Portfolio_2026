import { academicProjects, appliedProjects } from '../data/content'
import TiltCard from './TiltCard'
import './Projects.css'

function Tags({ tags }) {
  return (
    <div className="proj-tags">
      {tags.map((t) => (
        <span className="tag" key={t}>
          {t}
        </span>
      ))}
    </div>
  )
}

export default function Projects() {
  const [featuredAcademic, ...otherAcademic] = academicProjects
  const featuredApplied = appliedProjects[0]

  return (
    <section id="projects" className="section projects">
      <div className="container">
        <div className="section-head" data-reveal>
          <span className="section-index">04</span>
          <h2 className="section-title">Selected_Work</h2>
          <span className="section-kicker">// academic & applied</span>
        </div>

        {/* 01. Academic & Research Work */}
        <div className="proj-subgroup" data-reveal>
          <div className="proj-subhead">
            <span className="proj-subhead-badge">01</span>
            <h3 className="proj-subhead-title">Academic & Research Work</h3>
            <span className="proj-subhead-line" />
          </div>

          {/* Featured Academic: Master's Research */}
          <article className="proj-featured proj-featured-academic" data-reveal>
            <div className="proj-featured-meta">
              <span className="proj-index">{featuredAcademic.index}</span>
              <span className="proj-status">{featuredAcademic.status}</span>
              <Tags tags={featuredAcademic.tags} />
            </div>
            <div className="proj-featured-body">
              <h3 className="proj-featured-title">{featuredAcademic.title}</h3>
              <p className="proj-featured-desc">{featuredAcademic.description}</p>
              {featuredAcademic.link && (
                <a className="proj-link" href={featuredAcademic.link} target="_blank" rel="noreferrer">
                  {featuredAcademic.linkLabel || 'Read Research Paper (PDF) ↗'}
                </a>
              )}
              <span className="proj-line" />
            </div>
          </article>

          {/* Supporting Academic Projects */}
          <div className="proj-grid proj-grid-academic">
            {otherAcademic.map((p) => (
              <TiltCard as="article" tilt={6} className="proj-card proj-card-large" data-reveal key={p.index}>
                <div className="proj-card-top">
                  <span className="proj-index">{p.index}</span>
                  <span className="proj-status">{p.status}</span>
                </div>
                <h3 className="proj-card-title">{p.title}</h3>
                <p className="proj-card-desc">{p.description}</p>
                <Tags tags={p.tags} />
                {p.link && (
                  <a className="proj-link" href={p.link} target="_blank" rel="noreferrer">
                    {p.linkLabel || 'View Project PDF ↗'}
                  </a>
                )}
              </TiltCard>
            ))}
          </div>
        </div>

        {/* 02. Applied Engineering & AI Systems */}
        <div className="proj-subgroup proj-subgroup-applied" data-reveal>
          <div className="proj-subhead">
            <span className="proj-subhead-badge">02</span>
            <h3 className="proj-subhead-title">Applied Engineering & AI Systems</h3>
            <span className="proj-subhead-line" />
          </div>

          <article className="proj-featured" data-reveal>
            <div className="proj-featured-meta">
              <span className="proj-index">{featuredApplied.index}</span>
              <span className="proj-status">{featuredApplied.status}</span>
              <Tags tags={featuredApplied.tags} />
            </div>
            <div className="proj-featured-body">
              <h3 className="proj-featured-title">{featuredApplied.title}</h3>
              <p className="proj-featured-desc">{featuredApplied.description}</p>
              {featuredApplied.link && (
                <a className="proj-link" href={featuredApplied.link} target="_blank" rel="noreferrer">
                  {featuredApplied.linkLabel || 'View on GitHub ↗'}
                </a>
              )}
              <span className="proj-line" />
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
