import React, { useState, useEffect, useMemo } from 'react';
import { Sparkles, CheckCircle2, RotateCcw, Crosshair, Layers, KeyRound, HelpCircle } from 'lucide-react';

const BRAND_WORD = 'Chibardoo';

// 12 карточек (6 реальных пар по 2 одинаковых символа)
const PAIR_ITEMS = [
  { symbol: '◆', pair: 'rhombus' },
  { symbol: '▲', pair: 'tri' },
  { symbol: '●', pair: 'dot' },
  { symbol: '■', pair: 'sq' },
  { symbol: '✦', pair: 'star' },
  { symbol: '⬡', pair: 'poly' },
];

const LEVEL_CONFIG = [
  { speed: 1.5, intervalMs: 45, zoneLeft: 32, zoneWidth: 36 },
  { speed: 2.3, intervalMs: 40, zoneLeft: 36, zoneWidth: 28 },
  { speed: 3.2, intervalMs: 36, zoneLeft: 40, zoneWidth: 20 },
];

const RED_STEPS = [
  { label: 'I', rgb: [95, 14, 24] },
  { label: 'II', rgb: [140, 16, 28] },
  { label: 'III', rgb: [185, 18, 34] },
  { label: 'IV', rgb: [235, 28, 44] },
];

const DEPTH_STEPS = [
  { label: 'A', delta: [25, 24, 26] },
  { label: 'B', delta: [10, 10, 12] },
  { label: 'C', delta: [-18, -4, -4] },
  { label: 'D', delta: [-55, -8, -10] },
];

const LEVEL_CODES = {
  pulse: 'CBD',
  palette: 'HAO',
  pairs: 'IRO',
};

// Порядок троек для маскировки: [CBD, HAO, IRO]
const SOURCES = ['CBD', 'HAO', 'IRO'];

function CodeDropBadge({ code, label }) {
  return (
    <div
      className="rule-item fade-in"
      style={{
        justifyContent: 'space-between',
        marginBottom: 14,
        padding: '10px 14px',
        background: 'rgba(167, 139, 250, 0.1)',
        borderColor: 'rgba(167, 139, 250, 0.35)',
      }}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
        <KeyRound size={15} className="rule-icon" />
        {label}
      </span>
      <span style={{ fontFamily: 'monospace', fontWeight: 700, letterSpacing: 3, fontSize: 15 }}>
        {code}
      </span>
    </div>
  );
}

export default function Chapter04({ nickname = 'Dirty Diana', onComplete }) {
  // 'pulse' -> 'palette' -> 'pairs' -> 'assemble' -> 'reveal'
  const [stage, setStage] = useState('pulse');

  // 1. Ползунок
  const [level, setLevel] = useState(0);
  const [cursor, setCursor] = useState(14);
  const [dir, setDir] = useState(1);
  const [pulseDone, setPulseDone] = useState(false);
  const [pulseMsg, setPulseMsg] = useState('');

  // 2. Калибровка цвета
  const [redIdx, setRedIdx] = useState(0);
  const [depthIdx, setDepthIdx] = useState(0);
  const [colorMsg, setColorMsg] = useState('');
  const [colorLocked, setColorLocked] = useState(false);

  // 3. Мемори 4x3
  const deck = useMemo(() => {
    const items = [...PAIR_ITEMS, ...PAIR_ITEMS].map((d, i) => ({ ...d, id: i }));
    for (let i = items.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }, []);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [mistakes, setMistakes] = useState(0);

  // 4. Финальный этап: для каждого из 3 слогов выбираем индекс буквы (0, 1, 2) внутри каждой тройки
  // Целевая логика:
  // Слог 0 (CHI): по 0-й букве из CBD (C), HAO (H), IRO (I)
  // Слог 1 (BAR): по 1-й букве из CBD (B), HAO (A), IRO (R)
  // Слог 2 (DOO): по 2-й букве из CBD (D), HAO (O), IRO (O) + echoO
  const [posBySyllable, setPosBySyllable] = useState([
    [0, 1, 2], // специально сбито со старта, чтобы не было очевидно
    [2, 0, 1],
    [1, 2, 0],
  ]);
  const [activeSlot, setActiveSlot] = useState(0);
  const [echoO, setEchoO] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);
  const [assembleError, setAssembleError] = useState('');

  useEffect(() => {
    if (stage !== 'pulse' || pulseDone) return;
    const cfg = LEVEL_CONFIG[level];
    const id = setInterval(() => {
      setCursor((prev) => {
        if (prev >= 93) {
          setDir(-1);
          return 91;
        }
        if (prev <= 7) {
          setDir(1);
          return 9;
        }
        return prev + dir * cfg.speed;
      });
    }, cfg.intervalMs);
    return () => clearInterval(id);
  }, [stage, dir, level, pulseDone]);

  const handleCatchPulse = () => {
    if (pulseDone) return;
    const cfg = LEVEL_CONFIG[level];
    const inZone = cursor >= cfg.zoneLeft && cursor <= cfg.zoneLeft + cfg.zoneWidth;

    if (inZone) {
      if (level + 1 < LEVEL_CONFIG.length) {
        setLevel((l) => l + 1);
        setPulseMsg(`Уровень ${level + 1}/3 пройден — скорость выросла.`);
      } else {
        setPulseDone(true);
        setPulseMsg('Уровень закрыт. Забери фрагмент ниже.');
      }
    } else {
      setLevel(0);
      setPulseMsg('Срыв синхронизации — возврат на 1-й уровень.');
    }
  };

  const mixedHex = useMemo(() => {
    const [r0, g0, b0] = RED_STEPS[redIdx].rgb;
    const [dr, dg, db] = DEPTH_STEPS[depthIdx].delta;
    const clamp = (n) => Math.max(0, Math.min(255, n));
    return `rgb(${clamp(r0 + dr)}, ${clamp(g0 + dg)}, ${clamp(b0 + db)})`;
  }, [redIdx, depthIdx]);

  const handleCheckMix = () => {
    if (redIdx === 2 && depthIdx === 2) {
      setColorLocked(true);
      setColorMsg('Точка найдена. Второй фрагмент открыт ниже.');
    } else if (redIdx < 2) {
      setColorLocked(false);
      setColorMsg('Мало насыщенности — сдвинь линию I–IV правее.');
    } else if (redIdx > 2) {
      setColorLocked(false);
      setColorMsg('Слишком ярко для архива — верни линию I–IV на шаг назад.');
    } else if (depthIdx < 2) {
      setColorLocked(false);
      setColorMsg('Слишком светло — добавь глубины по линии A–D.');
    } else {
      setColorLocked(false);
      setColorMsg('Ушло в глухую тень — чуть ослабь глубину.');
    }
  };

  const handleCardFlip = (idx) => {
    if (flipped.includes(idx) || matched.includes(idx) || flipped.length === 2) return;
    const next = [...flipped, idx];
    setFlipped(next);

    if (next.length === 2) {
      const [a, b] = next;
      if (deck[a].pair === deck[b].pair) {
        setMatched((prev) => [...prev, a, b]);
        setFlipped([]);
      } else {
        setMistakes((m) => m + 1);
        setTimeout(() => setFlipped([]), 650);
      }
    }
  };

  const isPairsDone = matched.length === deck.length;

  const cycleSourcePos = (syllableIdx, sourceIdx) => {
    setAssembleError('');
    setPosBySyllable((prev) =>
      prev.map((row, sIdx) => {
        if (sIdx !== syllableIdx) return row;
        const nextRow = [...row];
        nextRow[sourceIdx] = (nextRow[sourceIdx] + 1) % 3;
        return nextRow;
      })
    );
  };

  const assembledSyllables = useMemo(() => {
    return posBySyllable.map((row, sIdx) => {
      const letters = SOURCES.map((code, srcIdx) => code[row[srcIdx]]);
      const base = letters.join('');
      return sIdx === 2 && echoO ? `${base}O` : base;
    });
  }, [posBySyllable, echoO]);

  const handleVerifyAssembly = () => {
    const isTargetPos =
      posBySyllable[0].every((p) => p === 0) &&
      posBySyllable[1].every((p) => p === 1) &&
      posBySyllable[2].every((p) => p === 2);

    if (isTargetPos && echoO) {
      setAssembleError('');
      setStage('reveal');
    } else if (isTargetPos && !echoO) {
      setAssembleError('Почти сложилось. Включи «×2 эхо» на конце.');
    } else {
      setAssembleError('Срез ещё не выровнен. Попробуй привести каждую тройку к единому номеру позиции.');
    }
  };

  // Этап 1: Ползунок
  if (stage === 'pulse') {
    const cfg = LEVEL_CONFIG[level];
    return (
      <div className="glass-card fade-in">
        <span className="chapter-badge">Секретный архив · Этап 1/3 · Ур. {level + 1}/3</span>
        <h2 className="serif-title chapter-title">Скоростной захват</h2>
        <p className="chapter-subtitle">
          {nickname}, останови бегунок в зоне на всех трёх уровнях.
        </p>

        <div
          style={{
            position: 'relative',
            height: 46,
            borderRadius: 12,
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid var(--card-border)',
            overflow: 'hidden',
            marginBottom: 16,
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: `${cfg.zoneLeft}%`,
              width: `${cfg.zoneWidth}%`,
              top: 0,
              bottom: 0,
              background: 'rgba(167, 139, 250, 0.28)',
              borderLeft: '1px dashed var(--accent)',
              borderRight: '1px dashed var(--accent)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: `calc(${cursor}% - 8px)`,
              top: 6,
              bottom: 6,
              width: 16,
              borderRadius: 6,
              background: '#fff',
              boxShadow: '0 0 14px rgba(255,255,255,0.85)',
            }}
          />
        </div>

        {pulseMsg && (
          <div className={pulseDone ? 'success-message fade-in' : 'feedback-hint fade-in'}>
            {pulseMsg}
          </div>
        )}

        {pulseDone && <CodeDropBadge code={LEVEL_CODES.pulse} label="Фрагмент уровня 1" />}

        {!pulseDone ? (
          <button type="button" className="btn-primary" onClick={handleCatchPulse}>
            <Crosshair size={16} style={{ marginRight: 6, verticalAlign: 'middle' }} />
            Зафиксировать
          </button>
        ) : (
          <button type="button" className="btn-primary" onClick={() => setStage('palette')}>
            Дальше →
          </button>
        )}
      </div>
    );
  }

  // Этап 2: Калибровка цвета
  if (stage === 'palette') {
    return (
      <div className="glass-card fade-in">
        <span className="chapter-badge">Секретный архив · Этап 2/3</span>
        <h2 className="serif-title chapter-title">Калибровка фильтра</h2>
        <p className="chapter-subtitle">
          По 4 положения на каждой линии. Подбери комбинацию, при которой фильтр сходится.
        </p>

        <div
          style={{
            width: 110,
            height: 110,
            borderRadius: '50%',
            margin: '0 auto 20px',
            background: mixedHex,
            border: '2px solid rgba(255,255,255,0.28)',
            boxShadow: `0 0 32px ${mixedHex}`,
            transition: 'background 0.15s ease, box-shadow 0.15s ease',
          }}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 18, textAlign: 'left' }}>
          <div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>Линия 1 (тон)</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
              {RED_STEPS.map((step, idx) => {
                const active = redIdx === idx;
                return (
                  <button
                    key={step.label}
                    type="button"
                    className="btn-ghost"
                    disabled={colorLocked}
                    onClick={() => {
                      setRedIdx(idx);
                      if (colorMsg) setColorMsg('');
                    }}
                    style={{
                      padding: '10px 0',
                      fontFamily: 'monospace',
                      borderColor: active ? 'var(--accent)' : undefined,
                      background: active ? 'rgba(167, 139, 250, 0.18)' : undefined,
                    }}
                  >
                    {step.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>Линия 2 (глубина)</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
              {DEPTH_STEPS.map((step, idx) => {
                const active = depthIdx === idx;
                return (
                  <button
                    key={step.label}
                    type="button"
                    className="btn-ghost"
                    disabled={colorLocked}
                    onClick={() => {
                      setDepthIdx(idx);
                      if (colorMsg) setColorMsg('');
                    }}
                    style={{
                      padding: '10px 0',
                      fontFamily: 'monospace',
                      borderColor: active ? 'var(--accent)' : undefined,
                      background: active ? 'rgba(167, 139, 250, 0.18)' : undefined,
                    }}
                  >
                    {step.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {colorMsg && (
          <div className={colorLocked ? 'success-message fade-in' : 'feedback-hint fade-in'}>
            {colorMsg}
          </div>
        )}

        {colorLocked && <CodeDropBadge code={LEVEL_CODES.palette} label="Фрагмент уровня 2" />}

        <div style={{ display: 'flex', gap: 10 }}>
          {!colorLocked ? (
            <button type="button" className="btn-primary" onClick={handleCheckMix}>
              Зафиксировать оттенок
            </button>
          ) : (
            <button type="button" className="btn-primary" onClick={() => setStage('pairs')}>
              Дальше →
            </button>
          )}
        </div>
      </div>
    );
  }

  // Этап 3: Мемори 4x3
  if (stage === 'pairs') {
    return (
      <div className="glass-card fade-in">
        <span className="chapter-badge">
          Секретный архив · Этап 3/3 · Ошибок: {mistakes}
        </span>
        <h2 className="serif-title chapter-title">Почти одинаковые</h2>
        <p className="chapter-subtitle">
          Закрой все 6 пар, чтобы получить последний фрагмент.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 8,
            maxWidth: 340,
            margin: '0 auto 18px',
          }}
        >
          {deck.map((card, idx) => {
            const open = flipped.includes(idx) || matched.includes(idx);
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleCardFlip(idx)}
                className="btn-ghost"
                style={{
                  aspectRatio: '1 / 1',
                  fontSize: 22,
                  padding: 0,
                  borderColor: matched.includes(idx) ? 'var(--success)' : open ? 'var(--accent)' : undefined,
                  background: matched.includes(idx)
                    ? 'rgba(52, 211, 153, 0.14)'
                    : open
                      ? 'rgba(167, 139, 250, 0.16)'
                      : undefined,
                }}
              >
                {open ? card.symbol : <Layers size={16} />}
              </button>
            );
          })}
        </div>

        {isPairsDone && (
          <>
            <div className="success-message fade-in">Матрица закрыта.</div>
            <CodeDropBadge code={LEVEL_CODES.pairs} label="Фрагмент уровня 3" />
          </>
        )}

        <button
          type="button"
          className="btn-primary"
          disabled={!isPairsDone}
          onClick={() => setStage('assemble')}
        >
          К сборке →
        </button>
      </div>
    );
  }

  // Этап 4: Маскированный срез по позициям внутри CBD / HAO / IRO
  if (stage === 'assemble') {
    const currentRow = posBySyllable[activeSlot];

    return (
      <div className="glass-card fade-in">
        <span className="chapter-badge">Финальный шифр</span>
        <h2 className="serif-title chapter-title">Срез по координатам</h2>
        <p className="chapter-subtitle">
          Три тройки — <strong>CBD</strong>, <strong>HAO</strong>, <strong>IRO</strong>. В каждом блоке выбери «прицел» (1, 2 или 3) так, чтобы проявилось слово.
        </p>

        {/* 3 блока-слога */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
          {assembledSyllables.map((word, idx) => {
            const active = activeSlot === idx;
            return (
              <button
                key={idx}
                type="button"
                className="btn-ghost"
                onClick={() => setActiveSlot(idx)}
                style={{
                  padding: '12px 6px',
                  fontFamily: 'monospace',
                  fontSize: 17,
                  letterSpacing: 2,
                  borderColor: active ? 'var(--accent)' : undefined,
                  background: active ? 'rgba(167, 139, 250, 0.2)' : undefined,
                }}
              >
                <div style={{ fontSize: 10, opacity: 0.65, marginBottom: 2 }}>Блок {idx + 1}</div>
                {word}
              </button>
            );
          })}
        </div>

        {/* Прицелы внутри активного блока */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
          {SOURCES.map((code, srcIdx) => {
            const pos = currentRow[srcIdx];
            const pickedChar = code[pos];
            return (
              <button
                key={code}
                type="button"
                className="btn-ghost"
                onClick={() => cycleSourcePos(activeSlot, srcIdx)}
                style={{
                  padding: '12px 8px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <span style={{ fontSize: 11, opacity: 0.65, fontFamily: 'monospace' }}>{code}</span>
                <span style={{ fontSize: 20, fontFamily: 'monospace', fontWeight: 700 }}>{pickedChar}</span>
                <span style={{ fontSize: 10, color: 'var(--accent)' }}>поз. {pos + 1}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="btn-ghost"
          onClick={() => {
            setEchoO((v) => !v);
            setAssembleError('');
          }}
          style={{
            width: '100%',
            marginBottom: 14,
            borderColor: echoO ? 'var(--accent)' : undefined,
            background: echoO ? 'rgba(167, 139, 250, 0.14)' : undefined,
          }}
        >
          ×2 эхо на конце: {echoO ? 'ВКЛ' : 'ВЫКЛ'}
        </button>

        {assembleError && <div className="feedback-text feedback-error">{assembleError}</div>}

        {hintLevel >= 1 && (
          <div className="feedback-hint fade-in">
            <strong>Намёк:</strong> смотри не на слово целиком, а на номер позиции — в одном блоке все три тройки должны дать свой «срез».
          </div>
        )}
        {hintLevel >= 2 && (
          <div className="feedback-hint fade-in">
            <strong>Ключ:</strong> Блок 1 — поз. 1 (<code>CHI</code>), Блок 2 — поз. 2 (<code>BAR</code>), Блок 3 — поз. 3 (<code>DO</code>) + <code>×2 эхо</code>.
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn-primary" onClick={handleVerifyAssembly}>
            Открыть архив
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              setPosBySyllable([
                [0, 1, 2],
                [2, 0, 1],
                [1, 2, 0],
              ]);
              setEchoO(false);
              setAssembleError('');
            }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <RotateCcw size={15} />
            Сброс
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setHintLevel((h) => Math.min(2, h + 1))}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <HelpCircle size={15} />
            Подсказка
          </button>
        </div>
      </div>
    );
  }

  // Финал
  return (
    <div className="glass-card fade-in">
      <span className="chapter-badge">Архив открыт</span>

      <div
        style={{
          margin: '10px auto 20px',
          padding: '18px 28px',
          borderRadius: 20,
          display: 'inline-block',
          background: 'linear-gradient(135deg, rgba(127, 29, 29, 0.5), rgba(167, 139, 250, 0.2))',
          border: '1px solid rgba(255, 255, 255, 0.22)',
          boxShadow: '0 14px 38px rgba(127, 29, 29, 0.35)',
        }}
      >
        <div style={{ fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', opacity: 0.75, marginBottom: 4 }}>
          Собранный триггер
        </div>
        <div className="serif-title" style={{ fontSize: 34, letterSpacing: 1 }}>
          {BRAND_WORD}
        </div>
      </div>

      <div className="success-message" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <CheckCircle2 size={18} />
        <span>Собрано из CBD · HAO · IRO, {nickname}.</span>
      </div>

      <div className="rule-item" style={{ textAlign: 'left', marginBottom: 20 }}>
        <Sparkles size={18} className="rule-icon" />
        <div>
          Теперь вся история целиком: бордовые резиночки на брекетах каждый месяц давали повод для шуток, из «чибардового» родилось «чибарду», а в итоге — идея будущего анимационного агентства детских праздников.
        </div>
      </div>

      <button type="button" className="btn-primary" onClick={() => onComplete?.()}>
        Идти дальше →
      </button>
    </div>
  );
}