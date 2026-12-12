import React, { useEffect, useRef, useState } from 'react';
import classnames from 'classnames';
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

const features = [
  {
    icon: '</>',
    title: 'Built for C# developers',
    description:
      'Write automations in C# with a rich API, modern .NET patterns, and tooling that feels familiar from the first project.',
  },
  {
    image: 'img/hass.png',
    title: 'Deep Home Assistant integration',
    description:
      'Use real-time events, entities, services, and state through fast websocket integration.',
  },
  {
    icon: 'rocket',
    title: 'Developer experience first',
    description:
      'Strong typing, IntelliSense, templates, and rapid local iteration help keep automations easy to maintain.',
  },
];

const fallbackStats = [
  { key: 'stars', value: 299, label: 'Stars' },
  { key: 'forks', value: 80, label: 'Forks' },
  { key: 'contributors', value: 48, label: 'Contributors' },
];

const githubRepositoryUrl = 'https://api.github.com/repos/net-daemon/netdaemon';
const githubContributorsUrl = `${githubRepositoryUrl}/contributors?per_page=1&anon=true`;

function formatStatValue(value) {
  if (!Number.isFinite(value)) {
    return value;
  }

  return new Intl.NumberFormat('en-US', {
    notation: value >= 10000 ? 'compact' : 'standard',
    maximumFractionDigits: 1,
  }).format(value);
}

function getContributorCount(linkHeader) {
  const lastPageMatch = linkHeader?.match(/[?&]page=(\d+)>;\s*rel="last"/);

  if (!lastPageMatch) {
    return null;
  }

  return Number.parseInt(lastPageMatch[1], 10);
}

async function fetchGithubStats(signal) {
  const [repositoryResponse, contributorsResponse] = await Promise.all([
    fetch(githubRepositoryUrl, { signal }),
    fetch(githubContributorsUrl, { signal }),
  ]);

  if (!repositoryResponse.ok || !contributorsResponse.ok) {
    throw new Error('Unable to load GitHub stats');
  }

  const repository = await repositoryResponse.json();
  const contributorCount = getContributorCount(contributorsResponse.headers.get('Link'));

  if (
    !Number.isFinite(repository.stargazers_count) ||
    !Number.isFinite(repository.forks_count) ||
    !Number.isFinite(contributorCount)
  ) {
    throw new Error('GitHub stats response was incomplete');
  }

  return [
    { key: 'stars', value: repository.stargazers_count, label: 'Stars' },
    { key: 'forks', value: repository.forks_count, label: 'Forks' },
    { key: 'contributors', value: contributorCount, label: 'Contributors' },
  ];
}

function RocketIcon() {
  return (
    <svg className={styles.featureSvgIcon} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 15 9 12a22.4 22.4 0 0 1 2.1-4A12.7 12.7 0 0 1 22 2c0 2.8-0.9 7.5-6 10.9A22.4 22.4 0 0 1 12 15Z"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
      <path
        d="M9 12H4s0.6-3 2-4c1.6-1.1 5 0 5 0"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
      <path
        d="M12 15v5s3-0.6 4-2c1.1-1.6 0-5 0-5"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
      <path
        d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-0.5 5-2c0.7-0.8 0.7-2.1-0.1-2.9-0.8-0.8-2.1-0.8-2.9-0.1Z"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
      <path
        d="M15 9h0.1"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="2.4"
      />
    </svg>
  );
}

function FeatureCard({ icon, image, title, description }) {
  const imageUrl = image ? useBaseUrl(image) : null;

  return (
    <article className={styles.featureCard}>
      <div className={styles.featureIcon}>
        {imageUrl ? <img src={imageUrl} alt="" /> : icon === 'rocket' ? <RocketIcon /> : <span>{icon}</span>}
      </div>
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </article>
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
      <pre className={styles.codePanel} aria-label="NetDaemon C# automation example">
        <code>
          <span className={classnames(styles.codeLine, cue === 'motion' && styles.sensor)}>
            entities.<span className={styles.property}>BinarySensor.OfficeMotion</span>
          </span>
          <span className={classnames(styles.codeLine, cue === 'change' && styles.sensor)}>
            {'    .'}<span className={styles.method}>StateChanges</span>()
          </span>
          <span className={classnames(styles.codeLine, cue === 'filter' && styles.action)}>
            {'    .'}<span className={styles.method}>Where</span>(e =&gt; e.<span className={styles.property}>New</span>.<span className={styles.method}>IsOn</span>())
          </span>
          <span className={classnames(styles.codeLine, cue === 'command' && styles.action, cue === 'lit' && styles.lit)}>
            {'    .'}<span className={styles.method}>Subscribe</span>(_ =&gt;{' '}
            <span className={styles.command}>entities.<span className={styles.property}>Light.Office</span>.<span className={styles.method}>TurnOn</span>());</span>
          </span>
        </code>
      </pre>
    </div>
  );
}

function DiscordLogo() {
  return (
    <svg viewBox="0 0 245 240" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M104.4 103.9c-5.7 0-10.2 5-10.2 11.1s4.6 11.1 10.2 11.1c5.7 0 10.3-5 10.2-11.1 0-6.1-4.5-11.1-10.2-11.1Zm36.5 0c-5.7 0-10.2 5-10.2 11.1s4.6 11.1 10.2 11.1c5.7 0 10.3-5 10.2-11.1 0-6.1-4.5-11.1-10.2-11.1Z"
      />
      <path
        fill="currentColor"
        d="M189.5 20h-134C44.2 20 35 29.2 35 40.6v135.2c0 11.4 9.2 20.6 20.5 20.6h113.4l-5.3-18.5 12.8 11.9 12.1 11.2L210 220V40.6c0-11.4-9.2-20.6-20.5-20.6Zm-38.6 130s-3.6-4.3-6.6-8.1c13.1-3.7 18.1-11.9 18.1-11.9-4.1 2.7-8 4.6-11.5 5.9-5 2.1-9.8 3.4-14.5 4.2-9.6 1.8-18.4 1.3-25.9-.1-5.7-1.1-10.6-2.7-14.7-4.2-2.3-.9-4.8-2-7.3-3.4-.3-.2-.6-.3-.9-.5-.2-.1-.3-.2-.4-.3-1.8-1-2.8-1.7-2.8-1.7s4.8 8 17.5 11.8c-3 3.8-6.7 8.3-6.7 8.3-22.1-.7-30.5-15.2-30.5-15.2 0-32.2 14.4-58.3 14.4-58.3 14.4-10.8 28.1-10.5 28.1-10.5l1 1.2c-18 5.2-26.3 13.1-26.3 13.1s2.2-1.2 5.9-2.9c10.7-4.7 19.2-6 22.7-6.3.6-.1 1.1-.2 1.7-.2 6.1-.8 13-1 20.2-.2 9.5 1.1 19.7 3.9 30.1 9.6 0 0-7.9-7.5-24.9-12.7l1.4-1.6s13.7-.3 28.1 10.5c0 0 14.4 26.1 14.4 58.3 0 0-8.5 14.5-30.7 15.2Z"
      />
    </svg>
  );
}

export default function Home() {
  const [stats, setStats] = useState(fallbackStats);

  useEffect(() => {
    document.body.classList.add('homepage-dark-navbar');

    return () => {
      document.body.classList.remove('homepage-dark-navbar');
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchGithubStats(controller.signal)
      .then(setStats)
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setStats(fallbackStats);
        }
      });

    return () => {
      controller.abort();
    };
  }, []);

  return (
    <Layout
      title="NetDaemon"
      description="C# automation platform for Home Assistant">
      <main className={styles.pageShell}>
        <section className={styles.hero}>
          <div className={styles.heroGlow} aria-hidden="true" />
          <div className={styles.heroGrid}>
            <div className={styles.heroContent}>
              <h1>
                Automate Home&nbsp;Assistant with <span>C#</span>
              </h1>
              <p className={styles.lede}>
                NetDaemon is a modern C# automation platform for Home Assistant.
                Powerful. Developer-friendly. Open source.
              </p>
              <div className={styles.heroActions}>
                <Link className={classnames(styles.button, styles.primaryButton)} to="/docs/user/started/get_started/">
                  Get Started <span aria-hidden="true">-&gt;</span>
                </Link>
                <Link className={classnames(styles.button, styles.secondaryButton)} to="/docs/user/">
                  View Documentation
                  <svg className={styles.buttonIcon} viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M4 5.4c0-.8.6-1.4 1.4-1.4H10c1.1 0 2 .4 2 1.2V20c0-.8-.9-1.2-2-1.2H5.4C4.6 18.8 4 18.2 4 17.4v-12Z"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M20 5.4c0-.8-.6-1.4-1.4-1.4H14c-1.1 0-2 .4-2 1.2V20c0-.8.9-1.2 2-1.2h4.6c.8 0 1.4-.6 1.4-1.4v-12Z"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.8"
                    />
                  </svg>
                </Link>
              </div>
            </div>
            <AutomationDemo />
          </div>
        </section>

        <section className={styles.features} aria-label="NetDaemon benefits">
          {features.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </section>

        <section className={styles.githubPanel} aria-label="GitHub community">
          <div className={styles.githubIntro}>
            <div className={styles.githubMark}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M12 0.3C5.4 0.3 0 5.7 0 12.4c0 5.3 3.4 9.8 8.2 11.4 0.6 0.1 0.8-0.3 0.8-0.6v-2.1c-3.3 0.7-4-1.4-4-1.4-0.5-1.4-1.3-1.8-1.3-1.8-1.1-0.7 0.1-0.7 0.1-0.7 1.2 0.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 0.1-0.8 0.4-1.3 0.7-1.6-2.7-0.3-5.5-1.3-5.5-5.9 0-1.3 0.5-2.4 1.2-3.2-0.1-0.3-0.5-1.6 0.1-3.2 0 0 1-0.3 3.3 1.2 1-0.3 2-0.4 3.1-0.4s2.1 0.1 3.1 0.4c2.3-1.6 3.3-1.2 3.3-1.2 0.6 1.6 0.2 2.9 0.1 3.2 0.8 0.9 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9 0.4 0.4 0.8 1.1 0.8 2.3v3.4c0 0.3 0.2 0.7 0.8 0.6 4.8-1.6 8.2-6.1 8.2-11.4C24 5.7 18.6 0.3 12 0.3Z"
                />
              </svg>
            </div>
            <div>
              <h2>Open source on GitHub</h2>
              <p>Join the community, contribute, and help make NetDaemon even better.</p>
              <Link className={styles.githubButton} to="https://github.com/net-daemon/netdaemon">
                View on GitHub
              </Link>
            </div>
          </div>
          <div className={styles.statsGrid}>
            {stats.map((stat) => (
              <div className={styles.stat} key={stat.label}>
                <strong>{formatStatValue(stat.value)}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.discordPanel} aria-label="Discord community">
          <div className={styles.discordIntro}>
            <div className={styles.discordMark}>
              <DiscordLogo />
            </div>
            <div>
              <h2>Join the NetDaemon Discord</h2>
              <p>Get help, share automations, discuss ideas, and follow what the community is building.</p>
            </div>
          </div>
          <Link className={styles.discordButton} to="https://discord.gg/K3xwfcX">
            Join Discord <span aria-hidden="true">-&gt;</span>
          </Link>
        </section>
      </main>
    </Layout>
  );
}
