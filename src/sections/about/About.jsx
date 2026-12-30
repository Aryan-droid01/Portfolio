import React, { useState, useEffect, useRef } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './About.css';
import CautionTape from '../../components/caution-tape/CautionTape';
import GlareHover from '../../components/ui/GlareHover';
import ScrollReveal from '../../components/ScrollReveal/ScrollReveal';

// Import tool icons from assets
import photoshopIcon from '../../assets/photoshop.svg';
import figmaIcon from '../../assets/figma.svg';
import illustratorIcon from '../../assets/illustrator.svg';
import antigravityIcon from '../../assets/antigravity.svg';
import chatgptIcon from '../../assets/chatgpt.svg';
import androidStudioIcon from '../../assets/android studio.svg';
import githubIcon from '../../assets/github.svg';
import vsCodeIcon from '../../assets/logos_visual-studio-code.svg';

export default function About() {
  const skills = [
    { name: 'Photoshop', category: 'Visual Design', icon: photoshopIcon, mastery: 89, workflow: 92, creativity: 96 },
    { name: 'Figma', category: 'Product Design', icon: figmaIcon, mastery: 96, workflow: 98, creativity: 95 },
    { name: 'Illustrator', category: 'Vector Art', icon: illustratorIcon, mastery: 84, workflow: 88, creativity: 94 },
    { name: 'Antigravity', category: 'Web Development', icon: antigravityIcon, mastery: 91, workflow: 94, creativity: 87 },
    { name: 'ChatGPT', category: 'AI Workflow', icon: chatgptIcon, mastery: 95, workflow: 97, creativity: 91 },
    { name: 'Android Studio', category: 'Android Apps', icon: androidStudioIcon, mastery: 76, workflow: 82, creativity: 79 },
    { name: 'GitHub', category: 'Version Control', icon: githubIcon, mastery: 84, workflow: 92, creativity: 74 },
    { name: 'VS Code', category: 'Code Editor', icon: vsCodeIcon, mastery: 93, workflow: 96, creativity: 86 }
  ];

  const editorialSections = [
    {
      number: '01',
      title: 'How I think',
      body: "I'm Aryan Verma, a Product Designer focused on creating digital experiences that feel intuitive, useful and meaningful. I believe good design starts with understanding people, not decorating screens.",
    },
    {
      number: '02',
      title: 'What I do',
      body: 'From product research and UX architecture to UI design, interaction design and branding, I enjoy working across different stages of the product journey.',
    },
    {
      number: '03',
      title: 'How I work',
      body: 'I enjoy exploring ideas, experimenting with technology and collaborating with teams to turn complex problems into simple experiences.',
    },
  ];

  const disciplines = [
    'PRODUCT DESIGN',
    'UX',
    'INTERACTION',
    'BRANDING',
    'FRONTEND',
  ];

  const [animate, setAnimate] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setAnimate(true);
          ScrollTrigger.refresh();
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);

    // Refresh GSAP ScrollTrigger as soon as the hero wrapper switches from
    // `display: none` to `display: block` (after the chain reveal or closing
    // a case study) so all three ScrollReveal instances measure real heights.
    let refreshRaf = 0;
    const scheduleRefresh = () => {
      if (refreshRaf) cancelAnimationFrame(refreshRaf);
      refreshRaf = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleRefresh) : null;
    ro?.observe(el);

    return () => {
      if (refreshRaf) cancelAnimationFrame(refreshRaf);
      ro?.disconnect();
      observer.disconnect();
    };
  }, []);

  return (
    <section id="about" ref={sectionRef} className="about-section">
      <div className="about-container">
        {/* ABOUT ME Section */}
        <div className="about-text-content">
          <h2 className="about-title">ABOUT ME</h2>

          <h3 className="about-tagline">
            I don't stick to one discipline. I follow problems, explore ideas and build solutions.
          </h3>

          <div className="about-divider" aria-hidden="true" />

          <div className="about-editorial-list">
            {editorialSections.map((section) => (
              <article className="about-editorial-item" key={section.number}>
                <h4 className="about-editorial-heading">
                  <span className="about-editorial-number">{section.number}</span>
                  <span className="about-editorial-dash" aria-hidden="true">
                    —
                  </span>
                  <span className="about-editorial-label">{section.title}</span>
                </h4>
                <div className="about-editorial-body">
                  <ScrollReveal
                    highlightColor={null}
                    mode="scrub"
                    splitBy="words"
                    effect="fade"
                    stagger={0.05}
                    duration={0.8}
                    smoothing={0}
                    baseOpacity={0.1}
                    baseRotation={3}
                    baseOffset={0}
                    enableBlur={true}
                    blurStrength={4}
                    containerClassName="about-scroll-reveal"
                    textClassName="about-scroll-reveal-text"
                  >
                    {section.body}
                  </ScrollReveal>
                </div>
              </article>
            ))}
          </div>

          <div className="about-divider" aria-hidden="true" />

          <div className="about-editorial-footer">
            <ul className="about-disciplines" aria-label="Design disciplines">
              {disciplines.map((item, idx) => (
                <React.Fragment key={item}>
                  <li className="about-discipline-item">{item}</li>
                  {idx < disciplines.length - 1 && (
                    <li className="about-discipline-sep" aria-hidden="true">
                      ·
                    </li>
                  )}
                </React.Fragment>
              ))}
            </ul>
            <span className="about-footer-note">Curious by default</span>
          </div>
        </div>

        {/* MY ARSENAL Section */}
        <div className="arsenal-header">
          <h3 className="arsenal-title">MY ARSENAL</h3>
        </div>

        <div className="skills-grid-4x2">
          {skills.map((skill, idx) => (
            <GlareHover
              key={idx}
              className="skill-card-compact"
              width="100%"
              height="auto"
              background="rgba(255, 255, 255, 0.01)"
              borderColor="rgba(255, 255, 255, 0.08)"
              borderRadius="0px"
              glareColor="#ffffff"
              glareOpacity={0.12}
              glareAngle={-45}
              glareSize={200}
              transitionDuration={800}
            >
              <div className="skill-card-header">
                <div className="skill-card-titles">
                  <h4 className="skill-name">{skill.name}</h4>
                  <span className="skill-category">{skill.category}</span>
                </div>
                <div className="skill-icon-wrapper">
                  <img src={skill.icon} className="skill-icon-img" alt={`${skill.name} icon`} />
                </div>
              </div>

              <div className="skill-card-details">
                <div className="skill-progress-item">
                  <div className="progress-label">
                    <span>Mastery</span>
                    <span>{skill.mastery}%</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: animate ? `${skill.mastery}%` : '0%' }}></div>
                  </div>
                </div>
                <div className="skill-progress-item">
                  <div className="progress-label">
                    <span>Workflow</span>
                    <span>{skill.workflow}%</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: animate ? `${skill.workflow}%` : '0%' }}></div>
                  </div>
                </div>
                <div className="skill-progress-item">
                  <div className="progress-label">
                    <span>Creativity</span>
                    <span>{skill.creativity}%</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: animate ? `${skill.creativity}%` : '0%' }}></div>
                  </div>
                </div>
              </div>
            </GlareHover>
          ))}
        </div>
      </div>
      <CautionTape />
    </section>
  );
}
