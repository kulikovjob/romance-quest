import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, RotateCcw, Check } from 'lucide-react';

const COLLAGE_FRAMES = [
  {
    id: 'p1',
    src: '/photos/01.jpg',
    slot: 'portrait',
    rotate: -7,
    top: '8%',
    left: '4%',
    width: '36%',
    baseZ: 2,
  },
  {
    id: 'p2',
    src: '/photos/02.jpg',
    slot: 'portrait',
    rotate: 6,
    top: '14%',
    left: '31%',
    width: '36%',
    baseZ: 1,
  },
  {
    id: 'p3',
    src: '/photos/03.jpg',
    slot: 'square',
    rotate: -4,
    top: '30%',
    left: '55%',
    width: '40%',
    baseZ: 3,
  },
];

export default function Chapter07({ nickname = 'Dirty Diana', onRestart }) {
  const [introDone, setIntroDone] = useState(false);
  const [brokenIds, setBrokenIds] = useState({});
  const [topId, setTopId] = useState('p3');
  const [noted, setNoted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setIntroDone(true), 1250);
    return () => clearTimeout(t);
  }, []);

  const markBroken = (id) => {
    setBrokenIds((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section className="glass-card fade-in" style={{ position: 'relative', overflow: 'hidden' }}>
      <AnimatePresence>
        {!introDone && (
          <motion.div
            key="final-intro"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeInOut' }}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 10,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              background: 'radial-gradient(circle at center, rgba(22, 101, 52, 0.45), rgba(12, 14, 18, 0.96))',
              backdropFilter: 'blur(6px)',
            }}
          >
            <span style={{ fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', opacity: 0.75, fontFamily: 'monospace' }}>
              07 · финал
            </span>
            <div className="serif-title" style={{ fontSize: 32, color: '#ecfdf5' }}>
              {nickname}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <span className="chapter-badge" style={{ marginBottom: 0 }}>
          07 · Финал
        </span>
        <span style={{ fontSize: 12, opacity: 0.7, fontFamily: 'monospace' }}>
          архив закрыт
        </span>
      </div>

      <h2 className="serif-title chapter-title">То, что хочется оставить на полке</h2>
      <p className="chapter-subtitle">
        {nickname}, в телефоне всё рано или поздно тонет в ленте. Эти кадры хочется реально распечатать, сунуть в нормальные рамки и поставить там, где видно каждый день.
      </p>

      {/* Один блок с тремя отдельными рамками внахлёст под углами */}
      <div
        style={{
          position: 'relative',
          height: 310,
          borderRadius: 20,
          marginBottom: 16,
          background: 'radial-gradient(circle at 50% 45%, rgba(22, 101, 52, 0.18), rgba(14, 16, 20, 0.92))',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          overflow: 'hidden',
        }}
      >
        {COLLAGE_FRAMES.map((frame) => {
          const isFallback = Boolean(brokenIds[frame.id]);
          const isTop = topId === frame.id;

          return (
            <motion.button
              key={frame.id}
              type="button"
              onClick={() => setTopId(frame.id)}
              initial={{ opacity: 0, scale: 0.92, rotate: frame.rotate * 1.4 }}
              animate={{
                opacity: 1,
                scale: isTop ? 1.03 : 1,
                rotate: frame.rotate,
              }}
              whileHover={{ scale: 1.05, rotate: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              style={{
                position: 'absolute',
                top: frame.top,
                left: frame.left,
                width: frame.width,
                aspectRatio: frame.slot === 'square' ? '1 / 1' : '3 / 4',
                padding: 7,
                borderRadius: 10,
                border: isTop
                  ? '1px solid rgba(255, 255, 255, 0.45)'
                  : '1px solid rgba(255, 255, 255, 0.18)',
                background: 'linear-gradient(155deg, #2d2624, #171517)',
                boxShadow: isTop
                  ? '0 22px 42px rgba(0, 0, 0, 0.65)'
                  : '0 14px 28px rgba(0, 0, 0, 0.48)',
                zIndex: isTop ? 10 : frame.baseZ,
                cursor: 'pointer',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: 6,
                  overflow: 'hidden',
                  background: '#111413',
                  border: '2px solid rgba(235, 227, 217, 0.88)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {!isFallback ? (
                  <img
                    src={frame.src}
                    alt=""
                    onError={() => markBroken(frame.id)}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                ) : (
                  <Camera size={18} style={{ color: 'rgba(236, 253, 245, 0.55)' }} />
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Обращение */}
      <div
        className="rule-item"
        style={{ textAlign: 'left', marginBottom: 16, alignItems: 'flex-start' }}
      >
        <div>
          Спасибо, что дошла до конца без скипа. Мне правда важно, что ты рядом — и дома, и в разговорах, и в тех мелочах, где не нужно делать вид, будто всё идеально.
        </div>
      </div>

      {noted && (
        <div
          className="success-message fade-in"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 14 }}
        >
          <Check size={16} />
          <span>Отмечено. Рамки за нами.</span>
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn-primary"
          onClick={() => setNoted(true)}
        >
          {noted ? 'Идем искать рамку и печатать фото' : 'Согласна'}
        </button>

        <button
          type="button"
          className="btn-ghost"
          onClick={() => onRestart?.()}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <RotateCcw size={14} />
          Сначала
        </button>
      </div>
    </section>
  );
}