import React, { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, Sparkles, KeyRound, Check, Lock } from 'lucide-react';

// Замени на свой путь в public/audio/, если захочешь живой mp3
const CUSTOM_AUDIO_SRC = '';

const SCENE_CARDS = [
  {
    id: 'scene-1',
    tag: 'Фрагмент №1',
    caption: 'Июльское солнце около двух-трёх дня, густые тени аллей и первые фразы о том, что «просто так» уже не работает',
    isKey: true,
    reply: 'Именно с этого июльского дня всё и пошло по-настоящему. Ключ у тебя.',
  },
  {
    id: 'scene-2',
    tag: 'Фрагмент №2',
    caption: 'Хруст лаваша, соус на пальцах и неожиданно честный разговор посреди уличного шума',
    isKey: false,
    reply: 'Тёплый кадр, но это уже не самый первый шаг. Вспомни, с чего всё началось.',
  },
  {
    id: 'scene-3',
    tag: 'Фрагмент №3',
    caption: 'Свет проектора гаснет, титры ещё не кончились, а вечер явно не собирается заканчиваться у касс',
    isKey: false,
    reply: 'Красивое продолжение, но начало истории было раньше. Попробуй другой фрагмент.',
  },
];

const NICK_PRESETS = ['Diana', 'Shadow Queen', 'Bad Girl', 'Midnight'];

const SEAL_LOCKS = [
  {
    id: 'slot-1',
    label: 'Ячейка A',
    slot: '01',
    tag: 'Проверка 1/3 · Слово',
    question: 'Сколько букв в слове «я» — если считать без кавычек и пробелов?',
    placeholder: 'Введи число',
    hint: 'Не усложняй, ответ буквально перед глазами.',
    check: (val) => ['1', '01'].includes(val.trim()),
    wrongMsg: 'Попробуй ещё раз — это совсем коротко.',
  },
  {
    id: 'slot-2',
    label: 'Ячейка B',
    slot: '08',
    tag: 'Проверка 2/3 · Математика',
    question: 'Чему равен √64?',
    placeholder: 'Введи число',
    hint: 'Какое число при умножении само на себя даёт 64.',
    check: (val) => ['8', '08'].includes(val.trim()),
    wrongMsg: 'Мимо — подумай, какое число в квадрате даёт 64.',
  },
  {
    id: 'slot-3',
    label: 'Ячейка C',
    slot: '2026',
    tag: 'Проверка 3/3 · Шифр',
    question: 'Расшифруй римскую запись: MMXXVI — и запиши ответ обычными цифрами.',
    placeholder: '4 цифры',
    hint: 'M = 1000, X = 10, V = 5, I = 1. Сложи всё слева направо.',
    check: (val) => val.trim() === '2026',
    wrongMsg: 'Не совсем — проверь десятки и единицы в конце.',
  },
];

export default function Chapter02({ onComplete }) {
  // 'intro' -> 'scene' -> 'seal' -> 'done'
  const [phase, setPhase] = useState('intro');
  const [nickname, setNickname] = useState('Dirty Diana');
  const [selectedScene, setSelectedScene] = useState(null);
  const [sceneSolved, setSceneSolved] = useState(false);

  // Состояние замков даты и активного шага
  const [unlocked, setUnlocked] = useState([false, false, false]);
  const [activeLockIdx, setActiveLockIdx] = useState(0);
  const [lockAnswer, setLockAnswer] = useState('');
  const [lockFeedback, setLockFeedback] = useState('');
  const [showLockHint, setShowLockHint] = useState(false);

  // Мелодия (Web Audio арпеджио или <audio> из public/audio)
  const [audioOn, setAudioOn] = useState(false);
  const audioCtxRef = useRef(null);
  const timerRef = useRef(null);
  const audioElRef = useRef(null);

  const stopMelody = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
  };

  const playNote = (ctx, freq, duration = 1.4, peak = 0.03) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  };

  const toggleAudio = async () => {
    if (audioOn) {
      stopMelody();
      setAudioOn(false);
      return;
    }

    if (CUSTOM_AUDIO_SRC) {
      if (!audioElRef.current) {
        audioElRef.current = new Audio(CUSTOM_AUDIO_SRC);
        audioElRef.current.loop = true;
        audioElRef.current.volume = 0.35;
      }
      await audioElRef.current.play();
      setAudioOn(true);
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const pattern = [220.0, 261.63, 329.63, 392.0, 174.61, 220.0, 261.63, 329.63];
    let step = 0;

    playNote(ctx, pattern[0], 1.8, 0.028);
    timerRef.current = setInterval(() => {
      step = (step + 1) % pattern.length;
      const note = pattern[step];
      playNote(ctx, note, 1.8, 0.028);
      if (step % 4 === 0) {
        playNote(ctx, note / 2, 2.6, 0.018);
      }
    }, 650);

    setAudioOn(true);
  };

  useEffect(() => {
    return () => {
      stopMelody();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const handleCheckLock = (e) => {
    e.preventDefault();
    const current = SEAL_LOCKS[activeLockIdx];
    if (current.check(lockAnswer)) {
      const nextUnlocked = unlocked.map((v, i) => (i === activeLockIdx ? true : v));
      setUnlocked(nextUnlocked);
      setLockAnswer('');
      setLockFeedback('');
      setShowLockHint(false);

      const nextClosed = nextUnlocked.findIndex((v) => !v);
      if (nextClosed !== -1) {
        setActiveLockIdx(nextClosed);
      }
    } else {
      setLockFeedback(current.wrongMsg);
    }
  };

  const allUnlocked = unlocked.every(Boolean);

  // Шаг 1: Заставка + мелодия + ник
  if (phase === 'intro') {
    return (
      <div className="glass-card fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 8 }}>
          <span className="chapter-badge" style={{ marginBottom: 0 }}>Глава 02 / 07</span>
          <button
            type="button"
            className="btn-ghost"
            onClick={toggleAudio}
            style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}
          >
            {audioOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
            {audioOn ? 'Мелодия вкл' : 'Включить мелодию'}
          </button>
        </div>

        <h2 className="serif-title chapter-title">Вход в историю</h2>
        <p className="chapter-subtitle">
          Имя пройдено. Выбери, под каким ником ты войдёшь в эту главу — и при желании включи мелодию.
        </p>

        <input
          type="text"
          className="quest-input"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="Твой игровой ник..."
          maxLength={24}
        />

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 24 }}>
          {NICK_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              className="btn-ghost"
              onClick={() => setNickname(preset)}
            >
              {preset}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn-primary"
          disabled={!nickname.trim()}
          onClick={() => setPhase('scene')}
        >
          Войти как «{nickname.trim() || 'Гость'}»
        </button>
      </div>
    );
  }

  // Шаг 2: Найди зацепку (самый первый момент)
  if (phase === 'scene') {
    return (
      <div className="glass-card fade-in">
        <span className="chapter-badge">Механика 1 · Хронология</span>
        <h2 className="serif-title chapter-title">Найди зацепку</h2>
        <p className="chapter-subtitle">
          {nickname}, перед тобой три фрагмента из нашего прошлого. Все они настоящие — но выбери тот, с которого всё началось.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20, textAlign: 'left' }}>
          {SCENE_CARDS.map((card) => {
            const active = selectedScene?.id === card.id;
            return (
              <button
                key={card.id}
                type="button"
                className="rule-item"
                style={{
                  cursor: 'pointer',
                  width: '100%',
                  borderColor: active ? 'var(--accent)' : undefined,
                  background: active ? 'rgba(167, 139, 250, 0.12)' : undefined,
                }}
                onClick={() => {
                  setSelectedScene(card);
                  if (card.isKey) setSceneSolved(true);
                }}
              >
                <Sparkles className="rule-icon" size={18} />
                <div>
                  <div style={{ fontSize: 12, color: 'var(--accent)', marginBottom: 4 }}>{card.tag}</div>
                  <div>{card.caption}</div>
                </div>
              </button>
            );
          })}
        </div>

        {selectedScene && (
          <div className={sceneSolved ? 'success-message fade-in' : 'feedback-hint fade-in'}>
            {selectedScene.reply}
          </div>
        )}

        <button
          type="button"
          className="btn-primary"
          disabled={!sceneSolved}
          onClick={() => setPhase('seal')}
        >
          {sceneSolved ? 'Забрать ключ и идти дальше' : 'Выбери первый фрагмент'}
        </button>
      </div>
    );
  }

  // Шаг 3: Собери доступ (дата 01.08.2026 по частям)
  // Шаг 3: Собери доступ (без визуального намека на дату до финала)
  if (phase === 'seal') {
    const currentLock = SEAL_LOCKS[activeLockIdx];

    return (
      <div className="glass-card fade-in">
        <span className="chapter-badge">Механика 2 · Фрагменты кода</span>
        <h2 className="serif-title chapter-title">Собери доступ</h2>
        <p className="chapter-subtitle">
          Три несвязанных на первый взгляд проверки. Закрой их по очереди — посмотрим, что сложится в итоге.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 20 }}>
          {SEAL_LOCKS.map((lock, idx) => {
            const isOpen = unlocked[idx];
            const isCurrent = idx === activeLockIdx && !allUnlocked;
            return (
              <button
                key={lock.id}
                type="button"
                onClick={() => {
                  setActiveLockIdx(idx);
                  setLockFeedback('');
                  setShowLockHint(false);
                }}
                className="btn-ghost"
                style={{
                  padding: '14px 8px',
                  borderColor: isOpen ? 'var(--success)' : isCurrent ? 'var(--accent)' : undefined,
                  color: isOpen ? '#d1fae5' : undefined,
                  background: isOpen
                    ? 'rgba(52, 211, 153, 0.12)'
                    : isCurrent
                      ? 'rgba(167, 139, 250, 0.12)'
                      : undefined,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                {isOpen ? <Check size={18} /> : isCurrent ? <KeyRound size={18} /> : <Lock size={18} />}
                <span style={{ fontSize: 13 }}>{lock.label}</span>
              </button>
            );
          })}
        </div>

        {!allUnlocked ? (
          <form onSubmit={handleCheckLock} style={{ marginBottom: 20 }}>
            <div className="rule-item" style={{ marginBottom: 12, textAlign: 'left' }}>
              <KeyRound className="rule-icon" size={18} />
              <div>
                <div style={{ fontSize: 12, color: 'var(--accent)', marginBottom: 4 }}>
                  {currentLock.tag} {unlocked[activeLockIdx] ? '· засчитано' : ''}
                </div>
                <div>{currentLock.question}</div>
              </div>
            </div>

            <input
              type="text"
              className={`quest-input ${lockFeedback ? 'input-error' : ''}`}
              value={lockAnswer}
              onChange={(e) => {
                setLockAnswer(e.target.value);
                if (lockFeedback) setLockFeedback('');
              }}
              placeholder={currentLock.placeholder}
              autoComplete="off"
            />

            {lockFeedback && <div className="feedback-text feedback-error">{lockFeedback}</div>}

            {showLockHint && (
              <div className="feedback-hint fade-in">
                <strong>Подсказка:</strong> {currentLock.hint}
              </div>
            )}

            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" className="btn-primary">
                Проверить
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setShowLockHint((v) => !v)}
              >
                Подсказка
              </button>
            </div>
          </form>
        ) : (
          <div className="success-message fade-in">
            Сложилось 01.08.2026. Совпадение? Не думаю. Доступ открыт.
          </div>
        )}

        <button
          type="button"
          className="btn-primary"
          disabled={!allUnlocked}
          onClick={() => setPhase('done')}
        >
          Открыть главу 03
        </button>
      </div>
    );
  }

  // Финал главы 02
  return (
    <div className="glass-card fade-in">
      <span className="chapter-badge">Глава 02 пройдена</span>
      <h2 className="serif-title chapter-title">Пропуск принят, {nickname}</h2>
      <div className="success-message">
        Разминка позади. Дальше будут настоящие загадки и воспоминания.
      </div>
      <button type="button" className="btn-primary" onClick={() => onComplete?.(nickname)}>
        Перейти к главе 03 →
      </button>
    </div>
  );
}