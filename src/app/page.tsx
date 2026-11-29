"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Github,
  Linkedin,
  Loader2,
  Mail,
  Menu,
  Search,
  Send,
  X,
} from "lucide-react";
import useScrollParallax from "@/hooks/useScrollParallax";
import SmoothScroll from "@/components/SmoothScroll";
import IntroLoader from "@/components/IntroLoader";
import ScrollSection from "@/components/ScrollSection";
import { AboutSection } from "@/components/portfolio/AboutSection";
import { EducationSection } from "@/components/portfolio/EducationSection";
import { CurrentFocusSection } from "@/components/portfolio/CurrentFocusSection";
import { SideNavigation } from "@/components/portfolio/SideNavigation";
import { ProjectsSection } from "@/components/portfolio/ProjectsSection";
import { ExperienceSection } from "@/components/portfolio/ExperienceSection";
import { CertificationsSection } from "@/components/portfolio/CertificationsSection";
import {
  navItems,
  NavItem,
  Project,
  skillGroups,
  socialLinks,
  SocialLink,
} from "@/data/portfolio";

const cinematicEasing = [0.22, 1, 0.36, 1];

const heroReveal = (reduced: boolean | null | undefined, delay = 0) =>
  reduced
    ? {
        initial: false,
        animate: { opacity: 1, y: 0, scale: 1 },
      }
    : {
        initial: { opacity: 0, y: 24, scale: 0.992 },
        animate: { opacity: 1, y: 0, scale: 1 },
        transition: { duration: 0.72, delay, ease: cinematicEasing as any },
      };

const reveal = (reduced: boolean | null | undefined, delay = 0) =>
  reduced
    ? {
        initial: false,
        animate: { opacity: 1, y: 0, scale: 1 },
      }
    : {
        initial: { opacity: 0, y: 28, scale: 0.992 },
        whileInView: { opacity: 1, y: 0, scale: 1 },
        viewport: { once: true, amount: 0.05 },
        transition: { duration: 0.72, delay, ease: cinematicEasing as any },
      };

const headingWordVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.88 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 130,
      damping: 15,
      mass: 0.7,
    },
  },
};

const arsenalHeadingWordVariants = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.92,
    transition: {
      duration: 0.32,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  visible: {
    ...headingWordVariants.visible,
    transition: {
      ...headingWordVariants.visible.transition,
      stiffness: 150,
    },
  },
};

function SectionLabel({ index, children }: { index: string; children: React.ReactNode }) {
  if (["01", "02", "03", "04", "05", "06", "07", "08"].includes(index)) {
    return null;
  }
  return (
    <div className="section-label">
      <span className="section-label__index">{index} /</span>
      <span>{children}</span>
    </div>
  );
}


function IconForLink({ label }: { label: string }) {
  if (label === "GitHub") return <Github size={18} />;
  if (label === "LinkedIn") return <Linkedin size={18} />;
  return <Mail size={18} />;
}




const ARSENAL_CARDS = [
  { id: "01", name: "Python", glyph: "Py", className: "c1", delay: "0.03s" },
  { id: "02", name: "JavaScript", glyph: "JS", className: "c2", delay: "0.06s" },
  { id: "03", name: "TypeScript", glyph: "TS", className: "c3", delay: "0.09s" },
  { id: "04", name: "C++", glyph: "C++", className: "c4", delay: "0.12s" },
  { id: "05", name: "SQL", glyph: "SQL", className: "tall c5", delay: "0.15s" },
  { id: "06", name: "R Programming", glyph: "R", className: "c6", delay: "0.18s" },
  { id: "07", name: "Next.js", glyph: "Nx", className: "hero-card c7", delay: "0.21s" },
  { id: "08", name: "Node.js", glyph: "No", className: "tall c8", delay: "0.24s" },
  { id: "09", name: "React", glyph: "Re", className: "c9", delay: "0.27s" },
  { id: "10", name: "Express", glyph: "Ex", className: "tall c10", delay: "0.30s" },
  { id: "11", name: "REST APIs", glyph: "{ }", className: "c11", delay: "0.33s" },
  { id: "12", name: "MongoDB", glyph: "DB", className: "c12", delay: "0.36s" },
  { id: "13", name: "Git & GitHub", glyph: "Git", className: "c13", delay: "0.39s" },
  { id: "14", name: "Docker Fundamentals", glyph: "Dkr", className: "c14", delay: "0.42s" },
  { id: "15", name: "Power BI", glyph: "BI", className: "hero-card c15", delay: "0.45s" },
];

export default function Home() {
  const reduced = useReducedMotion();
  const heroSignalRef = useRef<HTMLDivElement | null>(null);
  const heroOrbitOneRef = useRef<HTMLDivElement | null>(null);
  const heroOrbitTwoRef = useRef<HTMLDivElement | null>(null);

  const [activeSection, setActiveSection] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [sent, setSent] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", message: "", website: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFlying, setIsFlying] = useState(false);
  const [formStatus, setFormStatus] = useState<string>("");
  const contactSectionRef = useRef<HTMLElement | null>(null);
  const hudPanelRef = useRef<HTMLDivElement | null>(null);
  const [showIntro, setShowIntro] = useState(true);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  useEffect(() => {
    const section = contactSectionRef.current;
    const panel = hudPanelRef.current;
    if (!section || !panel) return;
    const fine = window.matchMedia("(hover:hover)").matches;

    const handlePointerMove = (e: PointerEvent) => {
      if (fine) {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        panel.style.setProperty("--ry", `${-6 + nx * 7}deg`);
        panel.style.setProperty("--rx", `${2 - ny * 6}deg`);
      }
    };

    section.addEventListener("pointermove", handlePointerMove);
    return () => section.removeEventListener("pointermove", handlePointerMove);
  }, []);

  const handleSubmitContact = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sent || isSubmitting) return;

    setFormStatus("");

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!trimmedName || !trimmedEmail || !trimmedMessage || !emailRegex.test(trimmedEmail)) {
      setFormStatus("Fill in your name, a valid email, and a message.");
      return;
    }

    setIsSubmitting(true);
    setIsFlying(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          message: trimmedMessage,
          website: formData.website.trim(),
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.success) {
        setIsFlying(false);
        setIsSubmitting(false);
        setFormStatus(data?.error || "Something went wrong. Please try again.");
        return;
      }

      setIsFlying(false);
      setIsSubmitting(false);
      setSent(true);
      setFormStatus("Thanks. I’ll reply soon.");
      setFormData({ name: "", email: "", message: "", website: "" });
    } catch {
      setIsFlying(false);
      setIsSubmitting(false);
      setFormStatus("Something went wrong. Please try again.");
    }
  };

  const sections = useMemo(
    () => ["about", "education", "skills", "projects", "experience", "certifications", "contact"],
    []
  );

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
      if (window.scrollY < 180) {
        setActiveSection("");
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(
          (entry) => entry.isIntersecting && setActiveSection(entry.target.id)
        ),
      { rootMargin: "-28% 0px -62% 0px" }
    );
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, [sections]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProject(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);


  useScrollParallax(heroSignalRef, 0.06, !!reduced);
  useScrollParallax(heroOrbitOneRef, 0.035, !!reduced);
  useScrollParallax(heroOrbitTwoRef, 0.05, !!reduced);


  useEffect(() => {
    if (typeof window === "undefined") return;
    if (selectedProject) {
      window.__lenis?.stop();
      document.body.classList.add("modal-open");
      document.documentElement.classList.add("modal-open");
      return () => {
        document.body.classList.remove("modal-open");
        document.documentElement.classList.remove("modal-open");
        window.__lenis?.start();
      };
    } else {
      document.body.classList.remove("modal-open");
      document.documentElement.classList.remove("modal-open");
      window.__lenis?.start();
    }
  }, [selectedProject]);

  const jumpTo = (href: string) => {
    if (typeof window !== "undefined" && window.__lenis && !reduced) {
      window.__lenis.scrollTo(href, {
        offset: 0,
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
    } else {
      document.querySelector(href)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    }
  };

  return (
    <>
      {showIntro && <IntroLoader onComplete={handleIntroComplete} />}
      <div className="site-shell" suppressHydrationWarning>
        <SmoothScroll />
        <header className={`site-nav ${scrolled ? "is-scrolled" : ""}`}>
          <a
            href="/"
            className="brand-logo"
            onClick={(e) => {
              e.preventDefault();
              jumpTo("#top");
            }}
            aria-label="Kartik Manjunath Nilekani - Back to top"
          >
            <svg className="brand-logo__stripes" width="22" height="18" viewBox="0 0 22 18" fill="none" aria-hidden="true">
              <path d="M4 18L10 0H7L1 18H4Z" fill="#EA5B24" />
              <path d="M10 18L16 0H13L7 18H10Z" fill="#ffffff" />
              <path d="M16 18L22 0H19L13 18H16Z" fill="#EA5B24" />
            </svg>
            <span className="brand-logo__badge">KMN</span>
            <div className="brand-logo__text">
              <span className="brand-logo__name">KARTIK</span>
              <span className="brand-logo__sub">MANJUNATH NILEKANI</span>
            </div>
          </a>
          <nav className="site-nav__links" aria-label="Primary navigation">
            {navItems.map((item: NavItem) => (
              <a
                key={item.href}
                className={activeSection === item.href.slice(1) ? "is-active" : ""}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  jumpTo(item.href);
                }}
              >
                {item.label}
              </a>
            ))}
            <a
              className="nav-cta"
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                jumpTo("#contact");
              }}
            >
              LET’S CONNECT <ArrowUpRight size={13} />
            </a>
          </nav>
          <div className="site-nav__controls">
            <SideNavigation activeSection={activeSection} jumpTo={jumpTo} />
          </div>
        </header>

        <div className="site-signal-rail" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>

        <main id="top">
          <section className="hero section-shell" aria-labelledby="hero-title">
            <div className="hero__texture" aria-hidden="true" />
            <div className="hero__grid-lines" aria-hidden="true" />
            <div className="hero__copy">
              <motion.div {...heroReveal(reduced, 0.05)} className="status-pill">
                <span className="status-dot" /> Open to opportunities
              </motion.div>
              <motion.p {...heroReveal(reduced, 0.12)} className="eyebrow hero__eyebrow">
                Computer science and business systems
              </motion.p>
              <motion.h1 {...heroReveal(reduced, 0.18)} id="hero-title">
                CURIOUS.
                <br />
                BUILDING.
                <br />
                <span className="hero__title-row">
                  ALWAYS <em>LEARNING.</em>
                </span>
              </motion.h1>
              <motion.p {...heroReveal(reduced, 0.24)} className="hero__lead">
                I build practical software, intelligent systems, and experiences that solve real problems.
              </motion.p>
              <div className="hero__actions">
                <button
                  type="button"
                  className="button button--primary"
                  onClick={() => jumpTo("#projects")}
                  suppressHydrationWarning
                >
                  View projects <ArrowDownRight size={16} />
                </button>
                <a
                  className="button button--ghost"
                  href="/kartiknilekani-resume.pdf?v=3"
                  target="_blank"
                  rel="noopener noreferrer"
                  download="kartiknilekani-resume.pdf"
                  suppressHydrationWarning
                >
                  Download Resume <ArrowUpRight size={16} />
                </a>
              </div>
              <div className="hero__socials">
                {socialLinks.map((link: SocialLink) => (
                  <a
                    href={link.href}
                    key={link.label}
                    target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                    rel={link.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                    aria-label={`${link.label} — ${link.note}`}
                  >
                    <span className="motion-link-content">
                      <IconForLink label={link.label} />
                      {link.label}
                    </span>
                  </a>
                ))}
              </div>
            </div>
            <motion.div {...heroReveal(reduced, 0.22)} className="hero__diagram" aria-hidden="true">
              <div ref={heroOrbitOneRef} className="hero__orbit hero__orbit--one parallax-layer" />
              <div ref={heroOrbitTwoRef} className="hero__orbit hero__orbit--two parallax-layer" />
              <motion.div
                ref={heroSignalRef}
                className="hero__signal-card parallax-layer"
                whileHover={reduced ? undefined : { y: -7, rotate: 0.8 }}
                transition={{ duration: 0.45, ease: cinematicEasing as any }}
              >
                <span className="mono">K / 2026</span>
                <strong>
                  Building useful
                  <br />
                  <span>systems.</span>
                </strong>
                <div className="hero__signal-line">
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
                <small>full-stack / ai / data</small>
              </motion.div>
              <div className="hero__node hero__node--a" />
              <div className="hero__node hero__node--b" />
              <div className="hero__node hero__node--c" />
            </motion.div>
            <div className="hero__scroll mono">
              <span>Scroll to inspect</span>
              <ChevronDown size={14} />
            </div>
          </section>

          <AboutSection SectionLabel={SectionLabel} jumpTo={jumpTo} />

          <EducationSection SectionLabel={SectionLabel} />


          <section id="skills" className="arsenal-wrap" aria-labelledby="skills-title">
            <div className="inner">
              <header className="head">
                <div>
                  <h2 id="skills-title" className="h1">
                    <span>TECHNICAL</span>
                    <span style={{ color: "#ec7440" }}>ARSENAL.</span>
                  </h2>
                  <div className="mono sub" style={{ marginTop: "clamp(10px, 1.4vh, 20px)", fontSize: 13, fontWeight: 700 }}>
                    Tools &times; Technologies &times; Skills
                  </div>
                  <div className="mono" style={{ marginTop: "clamp(8px, 1.2vh, 16px)", fontSize: 13, letterSpacing: ".1em", color: "#c4c0c8" }}>
                    <b style={{ color: "#ec7440" }}>15</b> displayed / <b style={{ color: "#ec7440" }}>15</b> total <b style={{ color: "#ec7440" }}>skills</b>
                  </div>
                </div>
                <p className="intro">
                  A curated set of technologies, tools, and frameworks <br className="br" />
                  I work to build, learn, and create.
                </p>
                <div className="mono tag">
                  Same tools. Bigger<br />
                  possibilities.
                </div>
              </header>
              <div className="grid">
                {ARSENAL_CARDS.map((card) => (
                  <div
                    key={card.id}
                    className={`t ${card.className}`}
                    style={{ animationDelay: card.delay }}
                  >
                    <div className="in">
                      <span className="n">{card.id}</span>
                      <span className="s">{card.name}</span>
                      <span className="g" aria-hidden="true">
                        {card.glyph}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>


          <ProjectsSection onOpen={setSelectedProject} />

          <ExperienceSection />

          <CertificationsSection />

          <CurrentFocusSection SectionLabel={SectionLabel} />

          <section
            id="contact"
            ref={contactSectionRef}
            className="contact-page-section"
            aria-labelledby="contact-title"
          >
            <div className="hud-main">
              <p className="hud-tag">
                <span className="hud-pulse" aria-hidden="true" />
                <span>
                  Open to useful
                  <br />
                  conversations.
                </span>
              </p>

              <div className="hud-hero-left">
                <div style={{ position: "relative" }}>
                  <h2 aria-hidden="true" className="hud-ghost">
                    Let’s build
                    <br />
                    Something
                    <br />
                    Useful.
                  </h2>
                  <h2 id="contact-title" className="hud-display-heading">
                    <span className="hud-ln">
                      <span>Let’s build</span>
                    </span>
                    <span className="hud-ln">
                      <span className="hud-hot">Something</span>
                    </span>
                    <span className="hud-ln">
                      <span className="hud-hot">
                        Useful<span className="hud-dot">.</span>
                      </span>
                    </span>
                  </h2>
                </div>
              <p className="hud-lede">
                Have an opportunity, project, or idea? I’d be happy to connect.
              </p>
              <div className="hud-links">
                <a
                  className="hud-chip"
                  href="https://github.com/Kartik01032005"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub profile"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.600 4.600 0 0 0 4 9.500c0 4.600 2.700 5.700 5.500 6-.6.600-.6 1.200-.5 2V21" />
                  </svg>
                  GitHub
                  <svg className="hud-arr" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M2 10 10 2M4 2h6v6" />
                  </svg>
                </a>
                <a
                  className="hud-chip"
                  href="https://www.linkedin.com/in/kartik-nilekani-287a6329b/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn profile"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z" />
                  </svg>
                  LinkedIn
                  <svg className="hud-arr" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M2 10 10 2M4 2h6v6" />
                  </svg>
                </a>
                <a
                  className="hud-chip hud-chip--ghost"
                  href="mailto:kartiknilekani568@gmail.com"
                  aria-label="Send an email"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                  Mail
                  <svg className="hud-arr" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M2 10 10 2M4 2h6v6" />
                  </svg>
                </a>
              </div>
            </div>

            <div className="hud-stage">
              <div className="hud-panel" ref={hudPanelRef}>
                <form className="hud-form" onSubmit={handleSubmitContact} noValidate suppressHydrationWarning>
                  <div className="hud-bar">
                    <b>New message</b>
                    <span>Online</span>
                  </div>

                  {/* Honeypot field for spam prevention */}
                  <div className="sr-only" aria-hidden="true" style={{ display: "none" }}>
                    <label htmlFor="website">Website</label>
                    <input
                      id="website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.website}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, website: e.target.value }))
                      }
                      suppressHydrationWarning
                    />
                  </div>

                  <div>
                    <label className="hud-label" htmlFor="contact-name">
                      Name
                    </label>
                    <div className="hud-f">
                      <input
                        id="contact-name"
                        name="name"
                        className="hud-input"
                        placeholder="Your name"
                        autoComplete="name"
                        required
                        minLength={2}
                        maxLength={100}
                        value={formData.name}
                        onChange={(e) => {
                          if (formStatus) setFormStatus("");
                          setFormData((prev) => ({ ...prev, name: e.target.value }));
                        }}
                        disabled={isSubmitting || sent}
                        suppressHydrationWarning
                      />
                    </div>
                  </div>

                  <div>
                    <label className="hud-label" htmlFor="contact-email">
                      Email
                    </label>
                    <div className="hud-f">
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        className="hud-input"
                        placeholder="you@example.com"
                        autoComplete="email"
                        required
                        maxLength={254}
                        value={formData.email}
                        onChange={(e) => {
                          if (formStatus) setFormStatus("");
                          setFormData((prev) => ({ ...prev, email: e.target.value }));
                        }}
                        disabled={isSubmitting || sent}
                        suppressHydrationWarning
                      />
                    </div>
                  </div>

                  <div>
                    <label className="hud-label" htmlFor="contact-msg">
                      Message <small id="count">{formData.message.length} / 600</small>
                    </label>
                    <div className="hud-f">
                      <textarea
                        id="contact-msg"
                        name="message"
                        maxLength={600}
                        className="hud-textarea"
                        placeholder="Tell me about the opportunity or idea…"
                        required
                        value={formData.message}
                        onChange={(e) => {
                          if (formStatus) setFormStatus("");
                          setFormData((prev) => ({ ...prev, message: e.target.value }));
                        }}
                        disabled={isSubmitting || sent}
                        suppressHydrationWarning
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    id="send"
                    className={`hud-btn ${sent ? "sent" : ""} ${isFlying ? "fly" : ""}`}
                    disabled={isSubmitting || sent}
                    suppressHydrationWarning
                  >
                    <span id="btxt">
                      {sent ? "Message sent" : isSubmitting ? "Sending…" : "Send message"}
                    </span>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" />
                    </svg>
                  </button>

                  <p className="hud-status" id="status" role="status" aria-live="polite">
                    {formStatus}
                  </p>
                </form>
              </div>
            </div>
          </div>

          <footer className="hud-footer">
            <span className="hud-cp">© 2026 Kartik Manjunath Nilekani</span>
            <span>Learn. Build. Fail. Improve. Repeat.</span>
            <a
              href="#top"
              id="top"
              onClick={(e) => {
                e.preventDefault();
                jumpTo("#top");
              }}
              aria-label="Back to top"
            >
              Back to top
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2 10 10 2M4 2h6v6" />
              </svg>
            </a>
          </footer>
        </section>
      </main>

      <AnimatePresence>
        {selectedProject && (
          <motion.div
            {...(reduced
              ? {}
              : {
                initial: { opacity: 0 },
                animate: { opacity: 1 },
                exit: { opacity: 0 },
                transition: { duration: 0.28, ease: cinematicEasing as any },
              })}
            className="modal-backdrop"
            data-lenis-prevent
            role="presentation"
            onClick={() => setSelectedProject(null)}
            onTouchMove={(e) => {
              if (e.target === e.currentTarget) {
                e.preventDefault();
              }
            }}
          >
            <motion.div
              {...(reduced
                ? {}
                : {
                  initial: { opacity: 0, y: 20, scale: 0.98 },
                  animate: { opacity: 1, y: 0, scale: 1 },
                  transition: { duration: 0.35 },
                })}
              className="case-modal"
              data-lenis-prevent
              role="dialog"
              aria-modal="true"
              aria-labelledby="case-title"
              onClick={(e) => e.stopPropagation()}
              onTouchMove={(e) => {
                e.stopPropagation();
              }}
            >
              <button
                className="modal-close"
                aria-label="Close case study"
                onClick={() => setSelectedProject(null)}
                suppressHydrationWarning
              >
                <X size={19} />
              </button>
              <div className="case-modal__top">
                <span className="eyebrow">Case study / {selectedProject.index}</span>
                <h2 id="case-title">{selectedProject.name}</h2>
                <p>{selectedProject.description}</p>
              </div>
              {(selectedProject.problem || selectedProject.solution) && (
                <div className="case-modal__grid">
                  {selectedProject.problem && (
                    <div>
                      <span className="detail-label">Problem</span>
                      <p>{selectedProject.problem}</p>
                    </div>
                  )}
                  {selectedProject.solution && (
                    <div>
                      <span className="detail-label">Solution</span>
                      <p>{selectedProject.solution}</p>
                    </div>
                  )}
                </div>
              )}
              {selectedProject.features && selectedProject.features.length > 0 && (
                <div className="case-modal__features">
                  <span className="detail-label">Key features</span>
                  <div className="feature-list">
                    {selectedProject.features.map((feature: string) => (
                      <span key={feature}>
                        <Check size={14} />
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="tag-row">
                {selectedProject.stack.map((item: string) => (
                  <span className="tag" key={item}>
                    {item}
                  </span>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div >
    </>
  );
}
