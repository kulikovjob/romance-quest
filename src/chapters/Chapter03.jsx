import React, { useState, useMemo } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';

// Подставь своё вертикальное фото из public/images/ (например, '/images/memory-02.jpg')
const PUZZLE_IMAGE = '/images/memory-02.jpg';
const GRID_COLS = 3;
const GRID_ROWS = 4;
const TOTAL_PIECES = GRID_COLS * GRID_ROWS;

const QUIZ_ITEMS = [
  {
    id: 'q1',
    tag: 'Духота',
    question: 'Когда я начинаю раскладывать всё по полочкам и душнить до деталей, что на самом деле происходит?',
    options: [
      {
        label: 'Пытаюсь удержать картину целиком, чтобы ни одна мелочь не выскользнула из фокуса',
        roast: 'Близко к механике, но это скорее инструмент, а не сам мотив.',
      },
      {
        label: 'Замечаю, где теряется смысл, и не могу просто пролистать мимо — даже если это уже лишнее',
        correct: true,
        reply: 'Попала. Со стороны выглядит как занудство, а внутри просто не выключается привычка доводить до сути — даже там, где пора остановиться.',
      },
      {
        label: 'Сверяю границы: насколько далеко можно зайти в разговоре, прежде чем станет тесно',
        roast: 'Звучит как эксперимент, но я не веду учёт твоего терпения по шкале.',
      },
    ],
  },
  {
    id: 'q2',
    tag: 'Ревность',
    question: 'Если говорить о моей ревности без оправданий и романтических клише — что это за механизм?',
    options: [
      {
        label: 'Реакция на неопределённость: ум пытается достроить сюжет там, где не хватает фактов',
        roast: 'Часть правды есть, но это больше про симптом, чем про саму суть.',
      },
      {
        label: 'Несовпадение внутреннего значения и внешней дистанции — когда важное кажется слишком хрупким',
        correct: true,
        reply: 'Да. Дело не в желании всё зажать в кулак — просто когда что-то становится слишком значимым, сложнее принимать полутона. Как думаешь, что здесь реально лечит?',
      },
      {
        label: 'Защитный рефлекс человека, который привык заранее готовиться к худшему сценарию',
        roast: 'Похоже на старую привычку, но не на то, что включает её рядом с тобой.',
      },
    ],
  },
  {
    id: 'q3',
    tag: 'Главное',
    question: 'Что я обожаю делать с тобой больше всего — без сложных сценариев?',
    options: [
      {
        label: 'Продумывать маршруты, поездки и идеальный день, чтобы ни одна минута не прошла впустую',
        roast: 'Это мне действительно нравится, но это про организацию, а не про главный импульс.',
      },
      {
        label: 'Целовать везде, где только можно — пока не собьётся весь серьёзный настрой',
        correct: true,
        reply: 'В яблочко. От макушки до самых неожиданных мест — это мой любимый способ сказать, что ты моя.',
      },
      {
        label: 'Разбирать детали прошедших встреч и сверять, кто как всё понял',
        roast: 'Это оставлю для разборов полётов — точно не главный кайф.',
      },
    ],
  },
];

function createShuffledBoard() {
  const solved = Array.from({ length: TOTAL_PIECES }, (_, i) => i);
  const arr = [...solved];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.every((v, i) => v === i)) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

export default function Chapter03({ nickname = 'Dirty Diana', onComplete }) {
  const [stage, setStage] = useState('puzzle'); // 'puzzle' -> 'quiz' -> 'done'
  const [board, setBoard] = useState(createShuffledBoard);
  const [selectedIdx, setSelectedIdx] = useState(null);

  const [qIdx, setQIdx] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [solvedQuestions, setSolvedQuestions] = useState(0);

  const isPuzzleSolved = useMemo(
    () => board.every((pieceId, pos) => pieceId === pos),
    [board]
  );

  const handleTileClick = (pos) => {
    if (isPuzzleSolved) return;
    if (selectedIdx === null) {
      setSelectedIdx(pos);
      return;
    }
    if (selectedIdx === pos) {
      setSelectedIdx(null);
      return;
    }
    setBoard((prev) => {
      const next = [...prev];
      [next[selectedIdx], next[pos]] = [next[pos], next[selectedIdx]];
      return next;
    });
    setSelectedIdx(null);
  };

  const currentQuestion = QUIZ_ITEMS[qIdx];

  const handleOptionClick = (opt) => {
    if (opt.correct) {
      setFeedback({ ok: true, text: opt.reply });
      setSolvedQuestions((c) => (feedback?.ok ? c : c + 1));
    } else {
      setFeedback({ ok: false, text: opt.roast });
    }
  };

  const handleNextQuestion = () => {
    setFeedback(null);
    if (qIdx + 1 < QUIZ_ITEMS.length) {
      setQIdx((i) => i + 1);
    } else {
      setStage('done');
    }
  };

  if (stage === 'puzzle') {
    return (
      <div className="glass-card fade-in">
        <span className="chapter-badge">Глава 03 / 07 · Пазл 3×4</span>
        <h2 className="serif-title chapter-title">Собери кадр</h2>
        <p className="chapter-subtitle">
          {nickname}, нажимай на два кусочка подряд, чтобы поменять их местами и открыть фото.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${GRID_COLS}, 1fr)`,
            gridTemplateRows: `repeat(${GRID_ROWS}, 1fr)`,
            gap: 4,
            maxWidth: 340,
            aspectRatio: `${GRID_COLS} / ${GRID_ROWS}`,
            margin: '0 auto 20px',
            padding: 6,
            borderRadius: 16,
            background: 'rgba(0, 0, 0, 0.35)',
            border: '1px solid var(--card-border)',
          }}
        >
          {board.map((pieceId, pos) => {
            const row = Math.floor(pieceId / GRID_COLS);
            const col = pieceId % GRID_COLS;
            const isSelected = selectedIdx === pos;
            const inPlace = pieceId === pos;

            const posX = GRID_COLS > 1 ? (col / (GRID_COLS - 1)) * 100 : 0;
            const posY = GRID_ROWS > 1 ? (row / (GRID_ROWS - 1)) * 100 : 0;

            return (
              <button
                key={pos}
                type="button"
                onClick={() => handleTileClick(pos)}
                style={{
                  border: isSelected
                    ? '2px solid var(--accent)'
                    : inPlace
                      ? '1px solid rgba(52, 211, 153, 0.45)'
                      : '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: 8,
                  cursor: 'pointer',
                  backgroundImage: `url(${PUZZLE_IMAGE})`,
                  backgroundSize: `${GRID_COLS * 100}% ${GRID_ROWS * 100}%`,
                  backgroundPosition: `${posX}% ${posY}%`,
                  backgroundColor: '#1e1b38',
                  transform: isSelected ? 'scale(0.96)' : 'scale(1)',
                  transition: 'transform 0.15s ease, border-color 0.15s ease',
                  width: '100%',
                  height: '100%',
                }}
                aria-label={`Фрагмент ${pos + 1}`}
              />
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              setBoard(createShuffledBoard());
              setSelectedIdx(null);
            }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <RotateCcw size={15} />
            Перемешать
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setBoard(Array.from({ length: TOTAL_PIECES }, (_, i) => i))}
          >
            Открыть кадр (без сборки)
          </button>
        </div>

        {isPuzzleSolved && (
          <div className="success-message fade-in">
            Кадр собран. Теперь проверим, насколько хорошо ты меня знаешь.
          </div>
        )}

        <button
          type="button"
          className="btn-primary"
          disabled={!isPuzzleSolved}
          onClick={() => setStage('quiz')}
        >
          Перейти к вопросам →
        </button>
      </div>
    );
  }

  if (stage === 'quiz') {
    return (
      <div className="glass-card fade-in">
        <span className="chapter-badge">
          Вопрос {qIdx + 1} из {QUIZ_ITEMS.length} · {currentQuestion.tag}
        </span>
        <h2 className="serif-title chapter-title">{currentQuestion.question}</h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
          {currentQuestion.options.map((opt) => (
            <button
              key={opt.label}
              type="button"
              className="btn-ghost"
              style={{ textAlign: 'left', padding: '14px 16px', fontSize: 15, lineHeight: 1.45 }}
              onClick={() => handleOptionClick(opt)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {feedback && (
          <div className={feedback.ok ? 'success-message fade-in' : 'feedback-hint fade-in'}>
            {feedback.text}
          </div>
        )}

        {feedback?.ok && (
          <button type="button" className="btn-primary" onClick={handleNextQuestion}>
            {qIdx + 1 < QUIZ_ITEMS.length ? 'Следующий вопрос →' : 'Завершить главу'}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="glass-card fade-in">
      <span className="chapter-badge">Глава 03 пройдена</span>
      <h2 className="serif-title chapter-title">Зачёт, {nickname}</h2>
      <div className="success-message" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <CheckCircle2 size={18} />
        <span>Пазл собран, вопросов закрыто: {solvedQuestions} из {QUIZ_ITEMS.length}.</span>
      </div>
      <button type="button" className="btn-primary" onClick={() => onComplete?.()}>
        Перейти к главе 04 →
      </button>
    </div>
  );
}