import { useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './ProjectPage.scss';

gsap.registerPlugin(ScrollTrigger);

const ProjectPage = ({ projects }) => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const pageRef = useRef(null);
    const heroRef = useRef(null);
    const outcomeRef = useRef(null);
    const storyCardsRef = useRef([]);
    const highlightsRef = useRef(null);
    const detailImageRef = useRef(null);
    const techRef = useRef(null);
    const backBtnRef = useRef(null);

    const project = projects.find(p => p.slug === slug);

    useEffect(() => {
        window.scrollTo(0, 0);
        storyCardsRef.current = [];
    }, [slug]);

    // Per-project SEO: title, description, canonical, Open Graph, JSON-LD
    useEffect(() => {
        if (!project) return;
        const SITE = 'https://yonatanhershko.vercel.app';
        const url = `${SITE}/project/${project.slug}`;
        const title = `${project.title} · ${project.role} · Yonatan Hershko`;
        const description = project.outcome;

        const setMeta = (attr, key, value) => {
            let el = document.head.querySelector(`meta[${attr}="${key}"]`);
            if (!el) {
                el = document.createElement('meta');
                el.setAttribute(attr, key);
                document.head.appendChild(el);
            }
            const prev = el.getAttribute('content');
            el.setAttribute('content', value);
            return () => (prev === null ? el.remove() : el.setAttribute('content', prev));
        };

        const prevTitle = document.title;
        document.title = title;
        const canonical = document.head.querySelector('link[rel="canonical"]');
        const prevCanonical = canonical?.getAttribute('href');
        canonical?.setAttribute('href', url);

        const restores = [
            setMeta('name', 'description', description),
            setMeta('property', 'og:title', title),
            setMeta('property', 'og:description', description),
            setMeta('property', 'og:url', url),
            setMeta('property', 'og:type', 'article'),
            setMeta('name', 'twitter:title', title),
            setMeta('name', 'twitter:description', description),
        ];

        const ld = document.createElement('script');
        ld.type = 'application/ld+json';
        ld.textContent = JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'CreativeWork',
            name: project.title,
            description,
            url,
            dateCreated: project.year,
            keywords: project.technologies?.join(', '),
            creator: { '@type': 'Person', name: 'Yonatan Hershko', url: SITE },
            sameAs: [project.liveUrl, project.appStoreUrl, project.playStoreUrl, project.githubUrl].filter(Boolean),
        });
        document.head.appendChild(ld);

        return () => {
            document.title = prevTitle;
            if (canonical && prevCanonical) canonical.setAttribute('href', prevCanonical);
            restores.forEach(r => r());
            ld.remove();
        };
    }, [project]);

    useEffect(() => {
        if (!project) return;

        const ctx = gsap.context(() => {
            const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

            tl.fromTo(backBtnRef.current,
                { y: -50, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.5 }
            );
            tl.fromTo(heroRef.current,
                { opacity: 0 },
                { opacity: 1, duration: 0.8 },
                '<0.1'
            );
            tl.fromTo(outcomeRef.current,
                { y: 40, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.7 },
                '-=0.3'
            );

            storyCardsRef.current.forEach((card) => {
                ScrollTrigger.create({
                    trigger: card,
                    start: 'top 80%',
                    onEnter: () => {
                        gsap.fromTo(card,
                            { y: 60, opacity: 0 },
                            { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }
                        );
                    },
                    once: true,
                });
            });

            if (highlightsRef.current) {
                ScrollTrigger.create({
                    trigger: highlightsRef.current,
                    start: 'top 80%',
                    onEnter: () => {
                        gsap.fromTo(highlightsRef.current,
                            { y: 50, opacity: 0 },
                            { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }
                        );
                        gsap.fromTo('.highlight-item',
                            { y: 30, opacity: 0 },
                            { y: 0, opacity: 1, duration: 0.5, stagger: 0.15, ease: 'power2.out', delay: 0.2 }
                        );
                    },
                    once: true,
                });
            }

            if (techRef.current) {
                ScrollTrigger.create({
                    trigger: techRef.current,
                    start: 'top 85%',
                    onEnter: () => {
                        gsap.fromTo(techRef.current,
                            { y: 40, opacity: 0 },
                            { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }
                        );
                    },
                    once: true,
                });
            }

        }, pageRef);

        return () => ctx.revert();
    }, [project]);

    if (!project) {
        return (
            <div className="project-page">
                <button className="back-btn" onClick={() => navigate('/')}>
                    <span className="arrow-back"></span> Back
                </button>
                <div className="project-hero-section">
                    <p>Project not found.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="project-page" ref={pageRef}>
            {/* Fixed Back Button */}
            <button className="back-btn" ref={backBtnRef} onClick={() => {
                document.body.scrollTop = 0;
                navigate('/');
            }}>
                <span className="arrow-back">←</span> Back
            </button>

            {/* Hero*/}
            <div className="project-hero-section" ref={heroRef}>
                <h1 className="hero-title">{project.title}</h1>
                <div className="hero-meta">
                    <span className="meta-label">{project.role}</span>
                    <span className="meta-divider">·</span>
                    <span className="meta-label">{project.year}</span>
                </div>
                {(project.githubUrl || project.liveUrl || project.liveLabel || project.appStoreUrl != null || project.playStoreUrl != null) && (
                    <div className="project-links">
                        {project.githubUrl && (
                            <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="project-link github-link"
                            >
                                View Code
                            </a>
                        )}
                        {project.liveUrl != null && (
                            <a
                                href={project.liveUrl || undefined}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="project-link live-link"
                            >
                                {project.liveUrlLabel || 'Live App'}
                            </a>
                        )}
                        {project.appStoreUrl != null && (
                            <a
                                href={project.appStoreUrl || undefined}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="project-link github-link"
                            >
                                iOS
                            </a>
                        )}
                        {project.playStoreUrl != null && (
                            <a
                                href={project.playStoreUrl || undefined}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="project-link github-link"
                            >
                                Android
                            </a>
                        )}
                        {project.liveLabel && !project.liveUrl && (
                            <span className="project-link coming-soon-link">
                                {project.liveLabel}
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* Lead with Outcome */}
            <div className="outcome-section" ref={outcomeRef}>
                <div className="outcome-inner">
                    <span className="section-label">Outcome</span>
                    <p className="outcome-text">{project.outcome}</p>
                </div>
            </div>

            {/* Full-width hero image */}
            <div className="full-image-section" ref={detailImageRef}>
                <img src={project.images[0]} alt={project.title} className="full-image" />
            </div>


            {/* Key Highlights */}
            {project.highlights && project.highlights.length > 0 && (
                <div className="highlights-section" ref={highlightsRef}>
                    <span className="section-label">Key Highlights</span>
                    <div className="highlights-grid">
                        {project.highlights.map((item, i) => (
                            <div key={i} className="highlight-item">
                                <span className="highlight-number">0{i + 1}</span>
                                <p className="highlight-text">{item}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Tech Stack */}
            {project.technologies && project.technologies.length > 0 && (
                <div className="tech-section" ref={techRef}>
                    <span className="section-label">Technologies</span>
                    <div className="tech-tags">
                        {project.technologies.map((tech, i) => (
                            <span key={i} className="tech-tag">{tech}</span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProjectPage;
