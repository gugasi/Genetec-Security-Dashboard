import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './TerminalDaemon.module.css';

interface TerminalDaemonProps {
  activeEvents: number;
}

type Severity = 'idle' | 'low' | 'medium' | 'high';

// Personality quips the daemon surfaces based on alert level
const QUIPS: Record<Severity, string[]> = {
  idle:   ['All clear 😌', 'Systems nominal.', 'Watching quietly…', 'ZZzz… still here.', '✓ Nothing to report'],
  low:    ['Activity detected.', 'Logging events…', 'Checking feeds… 👀', 'On it.', 'Scanning…'],
  medium: ['Multiple alerts!', 'Prioritising… 🔸', 'Running checks!', 'Stay sharp.', 'Eyes open!'],
  high:   ['⚠ CRITICAL LOAD!', 'ALL HANDS ON DECK', '!!!  INCIDENT  !!!', 'RESPOND NOW !!!', '🚨 ALERT 🚨'],
};

// Code-ish characters that drift upward as activity particles
const GLYPHS = ['01', '10', '/>', '{}', '#!', ';;', '[]', '&&', '||', '>_'];

// How often (ms) a quip fires per severity level
const QUIP_INTERVAL: Record<Severity, number> = {
  idle: 9000, low: 5500, medium: 3500, high: 2000,
};

export function TerminalDaemon({ activeEvents }: TerminalDaemonProps) {
  const [expanded, setExpanded] = useState(false);
  const [quip, setQuip]         = useState('');
  const [showQuip, setShowQuip] = useState(false);
  // Suppress the very-first auto-quip so it doesn't fire on mount before the
  // user has even looked at the page.
  const firstRender = useRef(true);

  const severity: Severity =
    activeEvents > 6 ? 'high' :
    activeEvents > 3 ? 'medium' :
    activeEvents > 0 ? 'low'    : 'idle';

  // Periodically bubble up a status quip
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }

    const fire = () => {
      const pool = QUIPS[severity];
      setQuip(pool[Math.floor(Math.random() * pool.length)]);
      setShowQuip(true);
      setTimeout(() => setShowQuip(false), 2800);
    };

    // Immediate fire on severity change, then on interval
    fire();
    const id = setInterval(fire, QUIP_INTERVAL[severity]);
    return () => clearInterval(id);
  }, [severity]);

  // Build stable particle list from activeEvents count
  const particleCount = Math.min(activeEvents, 8);
  const particles = Array.from({ length: particleCount }, (_, i) => ({
    id:    i,
    glyph: GLYPHS[i % GLYPHS.length],
    left:  6 + Math.round((i / Math.max(particleCount - 1, 1)) * 88), // spread 6–94%
    delay: parseFloat(((i * 0.28) % 2).toFixed(2)),
    dur:   parseFloat((1.9 + (i * 0.35) % 1.4).toFixed(2)),
  }));

  // Terminal screen text per severity
  const termLabel =
    severity === 'idle'   ? '· idle ·' :
    severity === 'low'    ? '> scan…'  :
    severity === 'medium' ? '> ALERT'  : '> !!!!!';

  return (
    <div className={`${styles.root} ${styles[severity]}`}>

      {/* ── Floating code particles ── */}
      <div className={styles.particles} aria-hidden="true">
        {particles.map((p) => (
          <span
            key={p.id}
            className={styles.particle}
            style={{
              left:              `${p.left}%`,
              animationDelay:    `${p.delay}s`,
              animationDuration: `${p.dur}s`,
            }}
          >
            {p.glyph}
          </span>
        ))}
      </div>

      {/* ── Speech / status bubble ── */}
      <AnimatePresence>
        {showQuip && (
          <motion.div
            role="status"
            aria-live="polite"
            className={styles.bubble}
            initial={{ opacity: 0, scale: 0.82, y: 10 }}
            animate={{ opacity: 1, scale: 1,    y: 0  }}
            exit   ={{ opacity: 0, scale: 0.88, y: 5  }}
            transition={{ type: 'spring', stiffness: 340, damping: 24 }}
          >
            {quip}
            <div className={styles.bubbleTail} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Expanded status card ── */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            className={styles.statusCard}
            initial={{ opacity: 0, y: 14, scale: 0.88 }}
            animate={{ opacity: 1, y: 0,  scale: 1    }}
            exit   ={{ opacity: 0, y: 8,  scale: 0.93 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
          >
            <div className={styles.cardTitle}>⬡ DAEMON STATUS</div>
            <div className={styles.cardRow}>
              <span>Active Events</span>
              <strong>{activeEvents}</strong>
            </div>
            <div className={styles.cardRow}>
              <span>Alert Level</span>
              <strong className={styles[`lvl_${severity}`]}>
                {severity.toUpperCase()}
              </strong>
            </div>
            <div className={styles.cardHint}>click daemon to dismiss</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main daemon widget (interactive button for a11y) ── */}
      <motion.button
        className={styles.daemonBtn}
        onClick={() => setExpanded((v) => !v)}
        whileHover={{ y: -7, scale: 1.05 }}
        whileTap  ={{ scale: 0.91 }}
        initial   ={{ opacity: 0, scale: 0.35, y: 45 }}
        animate   ={{ opacity: 1, scale: 1,    y: 0  }}
        transition={{ type: 'spring', damping: 13, stiffness: 185, delay: 0.35 }}
        aria-label={`System daemon – ${activeEvents} active event${activeEvents !== 1 ? 's' : ''}. Alert level: ${severity}. Click for status panel.`}
      >
        {/* Pulsing glow rings */}
        <span className={`${styles.ring} ${styles.ring1}`} aria-hidden="true" />
        <span className={`${styles.ring} ${styles.ring2}`} aria-hidden="true" />

        {/* The floating island blob */}
        <div className={styles.island} aria-hidden="true">

          {/* Idle-only twinkle stars */}
          {severity === 'idle' && (
            <div className={styles.stars}>
              <span className={styles.star} style={{ top: '12%', left: '16%', animationDelay: '0s'   }}>✦</span>
              <span className={styles.star} style={{ top: '18%', left: '72%', animationDelay: '0.6s' }}>✦</span>
              <span className={styles.star} style={{ top: '58%', left: '80%', animationDelay: '1.2s' }}>✦</span>
            </div>
          )}

          {/* ── Cat character ── */}
          <div className={styles.cat}>

            {/* Tail */}
            <div className={styles.catTail} />

            {/* Body + belly patch */}
            <div className={styles.catBody}>
              <div className={styles.catBelly} />
            </div>

            {/* Typing paws */}
            <div className={`${styles.catPaw} ${styles.pawL}`} />
            <div className={`${styles.catPaw} ${styles.pawR}`} />

            {/* Head */}
            <div className={styles.catHead}>
              {/* Ears with inner-ear detail */}
              <div className={`${styles.catEar} ${styles.earL}`}>
                <div className={styles.innerEar} />
              </div>
              <div className={`${styles.catEar} ${styles.earR}`}>
                <div className={styles.innerEar} />
              </div>

              {/* Blush cheeks (fade on high-severity) */}
              <div className={`${styles.blush} ${styles.blushL}`} />
              <div className={`${styles.blush} ${styles.blushR}`} />

              {/* Eyes — height & color driven by CSS vars */}
              <div className={styles.catEyes}>
                <div className={styles.catEye} />
                <div className={styles.catEye} />
              </div>

              <div className={styles.catNose} />

              {/* Whiskers as real HTML spans */}
              <div className={styles.whiskerGroup} aria-hidden="true">
                <span className={`${styles.whisker} ${styles.wL1}`} />
                <span className={`${styles.whisker} ${styles.wL2}`} />
                <span className={`${styles.whisker} ${styles.wR1}`} />
                <span className={`${styles.whisker} ${styles.wR2}`} />
              </div>
            </div>

            {/* Mini laptop / terminal */}
            <div className={styles.laptop}>
              <div className={styles.screen}>
                {/* CRT scanline overlay */}
                <div className={styles.scanlines} />
                {/* Terminal prompt line */}
                <div className={styles.termLine}>
                  <span className={styles.prompt}>$</span>
                  <span className={styles.cmd}>{termLabel}</span>
                  <span className={styles.cursor} />
                </div>
              </div>
              <div className={styles.laptopBase} />
            </div>
          </div>
        </div>

        {/* Event count badge */}
        <AnimatePresence mode="wait">
          <motion.span
            key={activeEvents}
            className={`${styles.badge} ${activeEvents === 0 ? styles.badgeOk : ''}`}
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0  }}
            exit   ={{ scale: 0             }}
            transition={{ type: 'spring', stiffness: 400, damping: 16 }}
            aria-hidden="true"
          >
            {activeEvents === 0 ? '✓' : activeEvents}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
