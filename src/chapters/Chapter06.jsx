import React, { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, MailOpen, CheckCircle2, RotateCcw } from 'lucide-react';

const FLASH_WORDS = [
  'Миронова',
  'Диана',
  'Я',
  'Тебя',
  'Люблю',
];

const ENVELOPES = [
  {
    id: 'armor',
    seal: '01',
    label: 'Без пафоса',
    stamp: 'чибардова',
    title: 'То, что обычно проглатываю',
    body: 'Я вообще не мастер красивых речей, мне проще поворчать или перевести в шутку. Если рядом с тобой иногда появляется каменное лицо — это не холод, а банальная ревность и страх. Внутри мне совсем не всё равно.',
  },
  {
    id: 'karma',
    seal: '02',
    label: 'Карма',
    stamp: 'обожнюю',
    title: 'Когда всё возвращается кругами',
    body: 'Я иногда смотрю, как люди умеют сливаться или играть на нервах, и вспоминаю свои старые истории — и лицей, и переписки, и как потом всё бьёт бумерангом. С тобой хочется без этих качелей. Просто по-человечески.',
  },
  {
    id: 'help',
    seal: '03',
    label: 'Косяк',
    stamp: 'люблю',
    title: 'Не умею стоять в стороне',
    body: 'Знаешь этот мой прикол — лезть помогать, даже когда заранее понимаю, что потом по мне могут пройтись. С тобой это не про «спасателя», а про то, что мне реально не пофиг, как ты себя чувствуешь.',
  },
  {
    id: 'crack',
    seal: '04',
    label: 'Тёмное',
    stamp: 'бусинка',
    title: 'То, что знают единицы',
    body: 'Снаружи я могу казаться крепким, но по морали далеко не железный. Бывали моменты, когда накрывало так, что хоть в петлю — и я сам себе когда-то сказал стоп. Поэтому когда я открываюсь тебе, это максимум доверия.',
  },
  {
    id: 'birthday',
    seal: '05',
    label: 'Дальше',
    stamp: 'кохання моє',
    title: 'Без сценария',
    body: 'Пусть удача будет рядом, логика не была отказной, а всё остальное вырулим. В этом «потом» мне просто хочется, чтобы оставалась ты — со своим характером, голосом и нашим шумом.',
  },
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mixRgb(c1, c2, t) {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `${r}, ${g}, ${b}`;
}

function getMoodPalette(progress) {
  const clamped = Math.max(0, Math.min(1, progress));
  const red = [153, 27, 27];
  const amber = [146, 102, 36];
  const green = [22, 101, 52];

  const glowRed = [244, 63, 94];
  const glowAmber = [234, 179, 8];
  const glowGreen = [74, 222, 128];

  const accentRgb =
    clamped < 0.5
      ? mixRgb(red, amber, clamped * 2)
      : mixRgb(amber, green, (clamped - 0.5) * 2);

  const glowRgb =
    clamped < 0.5
      ? mixRgb(glowRed, glowAmber, clamped * 2)
      : mixRgb(glowAmber, glowGreen, (clamped - 0.5) * 2);

  return {
    accentRgb,
    glowRgb,
    surfaceBg: `linear-gradient(170deg, rgba(${accentRgb}, 0.34), rgba(18, 18, 24, 0.94))`,
    borderColor: `rgba(${glowRgb}, 0.38)`,
    badgeColor: `rgb(${glowRgb})`,
  };
}

export default function Chapter06({ nickname = 'Dirty Diana', onComplete }) {
  const [openedIds, setOpenedIds] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [flashState, setFlashState] = useState(null); // { key, word, index }
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const activeEnvelope = useMemo(
    () => (activeId ? ENVELOPES.find((e) => e.id === activeId) || null : null),
    [activeId]
  );

  const allOpened = openedIds.length === ENVELOPES.length;
  const palette = useMemo(
    () => getMoodPalette(openedIds.length / ENVELOPES.length),
    [openedIds.length]
  );

  const handleSelectEnvelope = (env, idx) => {
    const prevEnv = idx > 0 ? ENVELOPES[idx - 1] : null;
    const unlocked = !prevEnv || openedIds.includes(prevEnv.id) || openedIds.includes(env.id);
    if (!unlocked) return;

    const word = FLASH_WORDS[idx] ?? FLASH_WORDS[FLASH_WORDS.length - 1];
    const key = `${env.id}-${Date.now()}`;

    setFlashState({ key, word, index: idx });
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setFlashState(null);
    }, 1500);

    setActiveId(env.id);
    if (!openedIds.includes(env.id)) {
      setOpenedIds((prev) => [...prev, env.id]);
    }
  };

  const handleReset = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setFlashState(null);
    setOpenedIds([]);
    setActiveId(null);
  };

  const overlayPortal =
    typeof document !== 'undefined'
      ? createPortal(
          <AnimatePresence>
            {flashState && (
              <motion.div
                key={flashState.key}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: 'easeInOut' }}
                style={{
                  position: 'fixed',
                  inset: 0,
                  zIndex: 9999,
                  pointerEvents: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 14,
                  padding: '0 24px',
                  background: `radial-gradient(circle at center, rgba(${palette.accentRgb}, 0.56), rgba(9, 9, 13, 0.92))`,
                  backdropFilter: 'blur(8px)',
                }}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.86, y: 12 }}
                  animate={{ opacity: 1, scale: 1.05, y: 0 }}
                  exit={{ opacity: 0, scale: 1.12, y: -12 }}
                  transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                  className="serif-title"
                  style={{
                    fontSize: 'clamp(38px, 8vw, 70px)',
                    letterSpacing: 2,
                    textAlign: 'center',
                    color: '#fff1f2',
                    textShadow: `0 0 42px rgba(${palette.glowRgb}, 0.9)`,
                  }}
                >
                  {flashState.word}
                </motion.div>

                <div style={{ display: 'flex', gap: 6 }}>
                  {FLASH_WORDS.map((w, idx) => (
                    <span
                      key={w}
                      style={{
                        width: 18,
                        height: 3,
                        borderRadius: 999,
                        background:
                          idx === flashState.index
                            ? `rgb(${palette.glowRgb})`
                            : 'rgba(255, 255, 255, 0.2)',
                      }}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <section
      className="glass-card fade-in"
      style={{
        borderColor: palette.borderColor,
        transition: 'border-color 0.7s ease, box-shadow 0.7s ease',
        boxShadow: `0 20px 50px rgba(0, 0, 0, 0.42), 0 0 36px rgba(${palette.accentRgb}, 0.22)`,
      }}
    >
      {overlayPortal}

      <div
        className="chapter-top-row"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}
      >
        <span className="chapter-badge" style={{ marginBottom: 0 }}>
          06 · То, что я не всегда говорю
        </span>
        <span style={{ fontSize: 12, opacity: 0.75, fontFamily: 'monospace' }}>
          {openedIds.length}/{ENVELOPES.length}
        </span>
      </div>

      <h2 className="serif-title chapter-title">Конверты</h2>
      <p className="chapter-subtitle">
        {nickname}, открывай по очереди. На старте всё запечатано — кликни первый конверт.
      </p>

      {/* Полоса гаммы от красного к зелёному */}
      <div
        style={{
          height: 5,
          borderRadius: 999,
          marginBottom: 14,
          background: 'linear-gradient(90deg, rgba(185, 28, 28, 0.85), rgba(202, 138, 4, 0.85), rgba(22, 163, 74, 0.9))',
          opacity: 0.55,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformOrigin: 'left center',
            transform: `scaleX(${openedIds.length / ENVELOPES.length})`,
            transition: 'transform 0.55s ease',
            background: 'linear-gradient(90deg, #ef4444, #eab308, #22c55e)',
          }}
        />
      </div>

      {/* Конверты */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(58px, 1fr))',
          gap: 8,
          marginBottom: 16,
        }}
      >
        {ENVELOPES.map((env, idx) => {
          const isOpened = openedIds.includes(env.id);
          const prevOpened = idx === 0 || openedIds.includes(ENVELOPES[idx - 1].id);
          const unlocked = prevOpened || isOpened;
          const isActive = activeId === env.id;
          const envPalette = getMoodPalette((idx + (isOpened ? 1 : 0.25)) / ENVELOPES.length);

          return (
            <motion.button
              key={env.id}
              type="button"
              disabled={!unlocked}
              onClick={() => handleSelectEnvelope(env, idx)}
              whileHover={unlocked ? { y: -2 } : undefined}
              whileTap={unlocked ? { scale: 0.96 } : undefined}
              style={{
                padding: '10px 6px',
                borderRadius: 12,
                border: isActive
                  ? `1px solid rgba(${envPalette.glowRgb}, 0.85)`
                  : `1px solid rgba(${envPalette.glowRgb}, 0.25)`,
                background: isActive
                  ? `linear-gradient(160deg, rgba(${envPalette.accentRgb}, 0.62), rgba(20, 20, 28, 0.9))`
                  : 'rgba(255, 255, 255, 0.04)',
                color: '#f8fafc',
                opacity: unlocked ? 1 : 0.38,
                cursor: unlocked ? 'pointer' : 'not-allowed',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 5,
                transition: 'background 0.6s ease, border-color 0.6s ease',
              }}
            >
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 10,
                  fontFamily: 'monospace',
                  fontWeight: 700,
                  background: isOpened ? `rgba(${envPalette.accentRgb}, 0.92)` : 'rgba(255, 255, 255, 0.12)',
                  border: '1px solid rgba(255, 255, 255, 0.32)',
                  transition: 'background 0.6s ease',
                }}
              >
                {env.seal}
              </span>
              {isOpened ? <MailOpen size={14} /> : <Mail size={14} />}
              <span style={{ fontSize: 10, opacity: 0.82 }}>{env.label}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Письмо */}
      <div
        style={{
          position: 'relative',
          minHeight: 184,
          borderRadius: 16,
          padding: '18px 18px 20px',
          marginBottom: 16,
          textAlign: 'left',
          background: palette.surfaceBg,
          border: `1px solid ${palette.borderColor}`,
          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.08)',
          overflow: 'hidden',
          display: 'flex',
          alignItems: activeEnvelope ? 'stretch' : 'center',
          justifyContent: activeEnvelope ? 'flex-start' : 'center',
          transition: 'background 0.75s ease, border-color 0.75s ease',
        }}
      >
        <AnimatePresence mode="wait">
          {activeEnvelope ? (
            <motion.div
              key={activeEnvelope.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.32 }}
              style={{ position: 'relative', width: '100%' }}
            >
              <div
                aria-hidden="true"
                className="serif-title"
                style={{
                  position: 'absolute',
                  right: 6,
                  bottom: -6,
                  fontSize: 34,
                  fontStyle: 'italic',
                  letterSpacing: 1,
                  color: `rgba(${palette.glowRgb}, 0.14)`,
                  transform: 'rotate(-8deg)',
                  pointerEvents: 'none',
                  userSelect: 'none',
                  transition: 'color 0.7s ease',
                }}
              >
                {activeEnvelope.stamp}
              </div>

              <div
                style={{
                  position: 'relative',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 11,
                  letterSpacing: 1.5,
                  textTransform: 'uppercase',
                  color: palette.badgeColor,
                  marginBottom: 8,
                  transition: 'color 0.7s ease',
                }}
              >
                <span>Конверт {activeEnvelope.seal}</span>
                <span>{nickname}</span>
              </div>

              <h3 className="serif-title" style={{ position: 'relative', fontSize: 20, margin: '0 0 8px', color: '#fff1f2' }}>
                {activeEnvelope.title}
              </h3>

              <p style={{ position: 'relative', margin: 0, fontSize: 14.5, lineHeight: 1.65, color: 'rgba(255, 241, 242, 0.9)' }}>
                {activeEnvelope.body}
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="sealed-placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                textAlign: 'center',
                color: 'rgba(255, 241, 242, 0.68)',
                fontSize: 14,
              }}
            >
              Ни один конверт ещё не вскрыт. Нажми на <strong>01</strong>, чтобы прочитать первое письмо.
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {allOpened && (
        <div
          className="success-message fade-in"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 14 }}
        >
          <CheckCircle2 size={16} />
          <span>Все конверты открыты.</span>
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn-primary"
          disabled={!allOpened}
          onClick={() => onComplete?.()}
        >
          К финалу (07) →
        </button>

        {openedIds.length > 0 && (
          <button
            type="button"
            className="btn-ghost"
            onClick={handleReset}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <RotateCcw size={14} />
            Запечатать снова
          </button>
        )}
      </div>
    </section>
  );
}