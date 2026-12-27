import React, { useState } from 'react';

export default function Chapter01({ onComplete }) {
  // 'rules' -> 'auth' -> 'success'
  const [step, setStep] = useState('rules');
  const [nameInput, setNameInput] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const triggerShake = () => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 400);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = nameInput.trim().toLowerCase().replace(/\s+/g, ' ');

    if (!cleaned) {
      setErrorMsg('Поле пустое. Попробуй всё же представиться ✨');
      triggerShake();
      return;
    }

    if (cleaned === 'dirty diana') {
      setErrorMsg('');
      setStep('success');
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    triggerShake();

    if (nextAttempts === 1) {
      setErrorMsg('Не совсем… Попробуй вспомнить, с чего все начиналось..');
    } else {
      setErrorMsg('Всё ещё мимо. Ладно, вот тебе небольшая наводка:');
      setShowHint(true);
    }
  };

  // Экран 1: Заголовок и правила
  if (step === 'rules') {
    return (
      <div className="glass-card fade-in">
        <span className="chapter-badge">Глава 01 / 07</span>
        <h1 className="serif-title chapter-title">Вход в историю</h1>
        <p className="chapter-subtitle">
          У меня для тебя кое-что есть. Но просто так я тебе это не покажу — придётся немного постараться.
        </p>

        <div className="rules-list">
          <div className="rule-item">
            <span className="rule-icon">✦</span>
            <span>
              <strong>Не торопись.</strong> Здесь нет таймера и правильных «оценок» — только наша история.
            </span>
          </div>
          <div className="rule-item">
            <span className="rule-icon">🔑</span>
            <span>
              <strong>Смотри вглубь.</strong> Каждая глава открывается после небольшого задания или выбора.
            </span>
          </div>
          <div className="rule-item">
            <span className="rule-icon">💌</span>
            <span>
              <strong>Дойдёшь до конца</strong> — в финале тебя ждёт настоящий сюрприз.
            </span>
          </div>
        </div>

        <button className="btn-primary" onClick={() => setStep('auth')}>
          Я готова. Начать
        </button>
      </div>
    );
  }

  // Экран 2: Загадка с именем
  if (step === 'auth') {
    return (
      <div className={`glass-card fade-in ${isShaking ? 'shake' : ''}`}>
        <span className="chapter-badge">Глава 01 / 07</span>
        <h2 className="serif-title chapter-title">Для начала — представься</h2>
        <p className="chapter-subtitle">
          Введи своё имя. Но не обычно, а как подсказывает сердце.
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            className={`quest-input ${errorMsg ? 'input-error' : ''}`}
            placeholder="Введи имя..."
            value={nameInput}
            onChange={(e) => {
              setNameInput(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            autoFocus
            autoComplete="off"
          />

          <div className={`feedback-text ${errorMsg ? 'feedback-error' : ''}`}>
            {errorMsg}
          </div>

          {showHint && (
            <div className="feedback-hint fade-in">
              <strong>Подсказка:</strong> Michael Jackson — 1987, альбом <em>Bad</em>. Вспомнила песню?
            </div>
          )}

          <button type="submit" className="btn-primary">
            Войти
          </button>
        </form>

        {!showHint && attempts === 1 && (
          <button
            type="button"
            className="btn-ghost"
            style={{ marginTop: '14px' }}
            onClick={() => setShowHint(true)}
          >
            Нужна подсказка
          </button>
        )}
      </div>
    );
  }

  // Экран 3: Успешный вход
  return (
    <div className="glass-card fade-in">
      <span className="chapter-badge">Доступ открыт</span>
      <h2 className="serif-title chapter-title">Dirty Diana</h2>
      <div className="success-message">
        Ну конечно, кто же ещё. Рад, что ты здесь — добро пожаловать в первую часть истории.
      </div>
      <button className="btn-primary" onClick={onComplete}>
        Перейти к главе 02 →
      </button>
    </div>
  );
}