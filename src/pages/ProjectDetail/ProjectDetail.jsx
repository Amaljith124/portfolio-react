import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import Reveal from '../../components/Reveal/Reveal';
import { Architecture, DemoAccess, FramedShot, Gallery, Highlights, ProjectLink } from './ProjectDetailParts';
import './ProjectDetail.scss';

export default function ProjectDetail() {
  const { projectSlug } = useParams();
  const { portfolio, basePath } = usePortfolio();
  const project = (portfolio.projects || []).find(item => item.slug === projectSlug);
  const email = portfolio.profile.email;

  if (!project) {
    // same answer as the Node server for an unknown slug (404 "No such project")
    return <main className="project-detail section-wrap"><p>No such project</p><Link to={basePath || '/'}>Back home</Link></main>;
  } else {
    const links = project.links || [];
    const gallery = project.gallery || [];
    const cover = gallery[0];
    const isShowcase = Boolean(cover || (project.highlights || []).length || project.demo);

    return <main className={`project-detail section-wrap ${isShowcase ? 'is-showcase' : ''}`.trim()}>
      <Link to={`${basePath}/#projects`} className="back-link"><ArrowLeft size={16} /> Back to projects</Link>
      <div className="section-eyebrow">{project.category}</div>
      <h1>{project.title}</h1>
      {project.tagline && <p className="detail-tagline">{project.tagline}</p>}
      <p className="detail-summary">{project.summary}</p>
      {links.length > 0 && <div className="detail-links">{links.map(link => <ProjectLink link={link} key={link.href} />)}</div>}
      {cover && <FramedShot shot={cover} eager className="detail-cover" />}
      {(project.highlights || []).length > 0 && <Highlights items={project.highlights} />}
      {project.demo && <DemoAccess demo={project.demo} />}
      {gallery.length > 1 && <Gallery shots={gallery.slice(1)} />}
      {(project.architecture || []).length > 0 && <Architecture parts={project.architecture} />}
      <Reveal className="detail-panel"><h2>Overview</h2><p>{project.description || project.summary}</p><h2>My contribution</h2><ul>{(project.contribution || []).map(item => <li key={item}>{item}</li>)}</ul><h2>Technologies</h2><div className="detail-tags">{(project.technologies || []).map(item => <span key={item}>{item}</span>)}</div></Reveal>
      {email && <a className="text-link" href={`mailto:${email}?subject=Project%20discussion`}>Discuss a similar project <ArrowUpRight size={15} /></a>}
    </main>;
  }
}
