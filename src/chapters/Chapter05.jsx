import React, { useState, useEffect, useMemo } from 'react';
import {
  MessageSquareHeart,
  Lock,
  CheckCircle2,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

const STORAGE_KEY = 'chibardoo_talk_v1';

const TALK_CARDS = [
  {
    id: 'memory',
    topic: 'Воспоминания',
    question: 'Какой момент между нами всплывает первым, когда не нужно ничего приукрашивать?',
    chips: ['Тихий вечер', 'Глупая шутка', 'Дорога куда-то', 'Тот самый взгляд'],
    dryNote: 'Зафиксировано. Без фильтров.',
  },
  {
    id: 'trust',
    topic: 'Доверие',
    question: 'В чём для тебя главный признак того, что рядом можно выключить броню?',
    chips: ['Молчание без напряжения', 'Честность в мелочах', 'Надёжный тыл', 'Право быть уставшей'],
    dryNote: 'Принято. Не обесцениваем.',
  },
  {
    id: 'bond',
    topic: 'Отношения',
    question: 'Что нам важно не растерять, когда быт начнёт требовать своего?',
    chips: ['Самоиронию', 'Разговоры вслух', 'Личное пространство', 'Маленькие ритуалы'],
    dryNote: 'Звучит как рабочий план.',
  },
  {
    id: 'desire',
    topic: 'Желания',
    question: 'Чего тебе сейчас хочется больше всего — в ближайшие недели, а не в теории?',
    chips: ['Выспаться и выдохнуть', 'Сменить картинку', 'Близости и тепла', 'Движа и идей'],
    dryNote: 'Записал. Будем держать в уме.',
  },
  {
    id: 'dream',
    topic: 'Мечты',
    question: 'О чём ты всё ещё мечтаешь, но редко произносишь вслух?',
    chips: ['Своё дело', 'Дом с характером', 'Свобода графика', 'Большое путешествие'],
    dryNote: 'Не обязательно звучать скромно.',
  },
  {
    id: 'future',
    topic: 'Будущее',
    question: 'Каким ты видишь наше общее «потом» — включая те самые смелые задумки?',
    chips: ['Команда из двоих', 'Шумно и по-своему', 'Спокойно и крепко', 'С Chibardoo на горизонте'],
    dryNote: 'Конверт почти готов к печати.',
  },
];

function getHonestyLabel(val) {
  if (val < 35) return 'Наполовину в шутку';
  if (val < 70) return 'Почти без защиты';
  return 'В лоб и по-честному';
}

export default function Chapter05({ nickname = 'Dirty Diana', onComplete }) {
  const [entries, setEntries] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore storage errors
    }
    return {};
  });

  const [activeIdx, setActiveIdx] = useState(0);
  const [sealed, setSealed] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // ignore storage errors
    }
  }, [entries]);

  const card = TALK_CARDS[activeIdx];
  const current = entries[card.id] || {
    honesty: 65,
    chips: [],
    note: '',
    done: false,
  };

  const completedCount = useMemo(
    () => TALK_CARDS.filter((c) => entries[c.id]?.done).length,
    [entries]
  );

  const patchCurrent = (patch) => {
    setEntries((prev) => ({
      ...prev,
      [card.id]: {
        honesty: 65,
        chips: [],
        note: '',
        done: false,
        ...prev[card.id],
        ...patch,
      },
    }));
  };

  const toggleChip = (chip) => {
    const exists = current.chips.includes(chip);
    const nextChips = exists
      ? current.chips.filter((x) => x !== chip)
      : [...current.chips, chip];
    patchCurrent({ chips: nextChips });
  };

  const handleSealCard = () => {
    patchCurrent({ done: true });
    if (activeIdx + 1 < TALK_CARDS.length) {
      setActiveIdx((i) => i + 1);
    } else {
      setSealed(true);
    }
  };

  const summaryText = useMemo(() => {
    const lines = TALK_CARDS.map((c, i) => {
      const item = entries[c.id] || {};
      const tags = item.chips?.length ? item.chips.join(', ') : '—';
      const note = item.note?.trim() ? ` — «${item.note.trim()}»` : '';
      const honesty = typeof item.honesty === 'number' ? item.honesty : 65;
      return `${i + 1}. ${c.topic} [честность ${honesty}%]: ${tags}${note}`;
    });
    return `Разговор · ${nickname}\n${lines.join('\n')}`;
  }, [entries, nickname]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (sealed) {
    return (
      <div className="glass-card fade-in">
        <span className="chapter-badge">04 · Давай поговорим · Запечатано</span>
        <h2 className="serif-title chapter-title">Конверт закрыт</h2>
        <p className="chapter-subtitle">
          {completedCount} из {TALK_CARDS.length} карточек на месте. Без пафоса — просто зафиксировали, что сейчас важно.
        </p>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            textAlign: 'left',
            marginBottom: 18,
          }}
        >
          {TALK_CARDS.map((c, i) => {
            const item = entries[c.id] || {};
            return (
              <div
                key={c.id}
                className="rule-item"
                style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: 13 }}>
                  <strong>
                    {i + 1}. {c.topic}
                  </strong>
                  <span style={{ opacity: 0.7, fontFamily: 'monospace' }}>
                    {item.honesty ?? 65}%
                  </span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {item.chips?.length ? item.chips.join(' · ') : 'Без тегов'}
                  {item.note?.trim() ? ` — «${item.note.trim()}»` : ''}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
          <button
            type="button"
            className="btn-ghost"
            onClick={handleCopy}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? 'Скопировано' : 'Отправить Вадиму'}
          </button>
          <button type="button" className="btn-ghost" onClick={() => setSealed(false)}>
            Вернуться к карточкам
          </button>
        </div>

        <button type="button" className="btn-primary" onClick={() => onComplete?.()}>
          Идти дальше →
        </button>
      </div>
    );
  }

  return (
    <div className="glass-card fade-in">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          marginBottom: 10,
        }}
      >
        <span className="chapter-badge" style={{ marginBottom: 0 }}>
          04 · Давай поговорим · {activeIdx + 1}/{TALK_CARDS.length}
        </span>
        <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
          готово: {completedCount}/{TALK_CARDS.length}
        </span>
      </div>

      {/* Индикатор колоды */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${TALK_CARDS.length}, 1fr)`,
          gap: 5,
          marginBottom: 16,
        }}
      >
        {TALK_CARDS.map((c, idx) => {
          const isDone = Boolean(entries[c.id]?.done);
          const isCurrent = idx === activeIdx;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={c.topic}
              style={{
                height: 7,
                borderRadius: 999,
                border: 'none',
                cursor: 'pointer',
                background: isDone
                  ? 'var(--success)'
                  : isCurrent
                    ? 'var(--accent)'
                    : 'rgba(255,255,255,0.14)',
              }}
            />
          );
        })}
      </div>

      <h2 className="serif-title chapter-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <MessageSquareHeart size={22} />
        <span>{card.topic}</span>
      </h2>
      <p className="chapter-subtitle">
        {nickname}, {card.question.charAt(0).toLowerCase() + card.question.slice(1)}
      </p>

      {/* Шкала честности */}
      <div
        className="rule-item"
        style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6, marginBottom: 14, textAlign: 'left' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
          <span style={{ color: 'var(--text-muted)' }}>Градус честности</span>
          <span style={{ fontFamily: 'monospace' }}>
            {current.honesty}% · {getHonestyLabel(current.honesty)}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={current.honesty}
          onChange={(e) => patchCurrent({ honesty: Number(e.target.value) })}
          style={{ width: '100%' }}
        />
      </div>

      {/* Быстрые осколки */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
        {card.chips.map((chip) => {
          const active = current.chips.includes(chip);
          return (
            <button
              key={chip}
              type="button"
              className="btn-ghost"
              onClick={() => toggleChip(chip)}
              style={{
                padding: '8px 12px',
                fontSize: 13,
                borderColor: active ? 'var(--accent)' : undefined,
                background: active ? 'rgba(167, 139, 250, 0.2)' : undefined,
              }}
            >
              {chip}
            </button>
          );
        })}
      </div>

      {/* Необязательная заметка */}
      <textarea
        value={current.note}
        onChange={(e) => patchCurrent({ note: e.target.value })}
        placeholder="Можно дописать пару слов от себя — или оставить пустым..."
        rows={3}
        style={{
          width: '100%',
          resize: 'vertical',
          borderRadius: 14,
          padding: '12px 14px',
          marginBottom: 12,
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid var(--card-border)',
          color: '#fff',
          fontSize: 14,
          outline: 'none',
        }}
      />

      <div
        className="feedback-hint"
        style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, textAlign: 'left' }}
      >
        <Sparkles size={15} style={{ flexShrink: 0 }} />
        <span>{card.dryNote}</span>
      </div>

      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn-ghost"
          disabled={activeIdx === 0}
          onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
        >
          <ChevronLeft size={16} />
          Назад
        </button>

        <button
          type="button"
          className="btn-primary"
          onClick={handleSealCard}
          style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
        >
          {current.done ? <CheckCircle2 size={16} /> : <Lock size={16} />}
          {activeIdx + 1 < TALK_CARDS.length ? 'Зафиксировать карточку' : 'Запечатать конверт'}
        </button>

        <button
          type="button"
          className="btn-ghost"
          disabled={activeIdx === TALK_CARDS.length - 1}
          onClick={() => setActiveIdx((i) => Math.min(TALK_CARDS.length - 1, i + 1))}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
        >
          Вперёд
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}