import React, { useEffect, useRef, useState } from 'react';
import CodeBlock from '@theme/CodeBlock';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './styles.module.css';

// Cue times in seconds in office-motion.mp4. Pausing or looping the video
// keeps the highlighted expression in sync without a separate timer.
function getCue(time) {
  if (time < 0.86 || time >= 12.5) return null;
  if (time < 2.62) return 'motion';
  if (time < 3.7) return 'change';
  if (time < 5.16) return 'filter';
  if (time < 8.09) return 'command';
  return 'lit';
}

const example = `entities.BinarySensor.OfficeMotion
    .StateChanges()
    .Where(e => e.New.IsOn())
    .Subscribe(_ => entities.Light.Office.TurnOn());`;

const topics = [
  {
    to: '/docs/user/started/get_started/',
    icon: 'M3 18l3 3m-3 0 2-2m4-3-3-3L16 3l5-1-1 6-10 10zM7 12H2l5-5h5m0 10v5l5-5v-6m-1-4v1',
    title: 'Set up NetDaemon',
    description: 'Install the templates and connect to Home Assistant.',
  },
  {
    to: '/docs/user/hass_model/hass_model_codegen/',
    icon: 'M3 9h6v6H3zM15 2h6v6h-6zM15 16h6v6h-6zM9 12h3V5h3m-3 7v7h3',
    title: 'Generate your entities',
    description: 'Use the lights and sensors in your home as C# properties.',
  },
  {
    to: '/docs/user/extensions/extensions_scheduling/',
    icon: 'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20M12 6v6l4 2',
    title: 'Schedule an action',
    description: 'Run code at sunset, at a set time or on a schedule.',
  },
];

function Icon({ path = 'M3 12h17m-7-7 7 7-7 7', size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

function AutomationDemo() {
  const videoRef = useRef(null);
  const [enabled, setEnabled] = useState(null);
  const [visible, setVisible] = useState(false);
  const [cue, setCue] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setEnabled(!motion.matches);
    let inView = false;
    const updateVisibility = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateVisibility();
    });

    updatePreference();
    observer.observe(video);
    motion.addEventListener('change', updatePreference);
    document.addEventListener('visibilitychange', updateVisibility);

    return () => {
      observer.disconnect();
      motion.removeEventListener('change', updatePreference);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    let frameId;
    let previousCue = null;

    function syncCue() {
      const nextCue = getCue(video.currentTime);
      if (nextCue === previousCue) return;
      previousCue = nextCue;

      // Speed up only the signal from the motion sensor to the lamp.
      const speed = nextCue && nextCue !== 'lit' ? 1.5 : 1;
      if (video.playbackRate !== speed) video.playbackRate = speed;
      setCue(nextCue);
    }

    function onFrame() {
      syncCue();
      frameId = video.requestVideoFrameCallback(onFrame);
    }

    video.addEventListener('timeupdate', syncCue);
    if (video.requestVideoFrameCallback) frameId = video.requestVideoFrameCallback(onFrame);
    return () => {
      video.removeEventListener('timeupdate', syncCue);
      if (frameId !== undefined) video.cancelVideoFrameCallback(frameId);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!enabled || !visible) {
      video.pause();
      return;
    }

    video.play().catch((error) => {
      if (error.name !== 'AbortError') setEnabled(false);
    });
    return () => video.pause();
  }, [enabled, visible]);

  const playing = enabled && visible;

  return (
    <div className={styles.codeWrap}>
      <div className={styles.scene}>
        <video
          ref={videoRef}
          muted
          playsInline
          loop
          preload="none"
          poster={useBaseUrl('/img/office-motion.webp')}
          src={useBaseUrl('/video/office-motion.mp4')}
          aria-label="NetDaemon responds to motion through Home Assistant and turns on the office light."
          onError={() => setFailed(true)}
        />
        {enabled !== null && !failed && (
          <button
            className={styles.playback}
            type="button"
            aria-label={playing ? 'Pause animation' : 'Play animation'}
            onClick={() => setEnabled(!playing)}>
            <svg viewBox="0 0 20 20" fill="currentColor" width="17" height="17" aria-hidden="true">
              <path d={playing ? 'M4 3H8V17H4ZM12 3H16V17H12Z' : 'M5 2L18 10 5 18Z'} />
            </svg>
          </button>
        )}
      </div>
      <div className={styles.sample} data-cue={cue}>
        <CodeBlock language="csharp" title="OfficeMotion.cs">
          {example}
        </CodeBlock>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Layout
      wrapperClassName="nd-home"
      title="NetDaemon"
      description="C# automation platform for Home Assistant">
      <main className={styles.home}>
        <section className={styles.hero}>
          <div>
            <h1>
              Automate<br />
              Home Assistant<br />
              with <span>C#.</span>
            </h1>
            <p>
              Control your lights, sensors and switches with typed entities and
              the .NET tools you already use.
            </p>
            <div className={styles.actions}>
              <Link className={styles.primary} to="/docs/user/started/get_started/">
                Get started <Icon />
              </Link>
              <Link to="/docs/user/">
                Read the docs <Icon path="m9 6 6 6-6 6" size={16} />
              </Link>
            </div>
          </div>
          <AutomationDemo />
        </section>

        <nav className={styles.topics} aria-label="Explore NetDaemon">
          {topics.map(({ to, icon, title, description }) => (
            <Link key={to} to={to}>
              <Icon path={icon} size={26} />
              <span>
                <strong>{title}</strong>
                <small>{description}</small>
              </span>
              <Icon size={21} />
            </Link>
          ))}
        </nav>
      </main>
    </Layout>
  );
}
