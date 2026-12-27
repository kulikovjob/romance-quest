import React, { useState, useEffect } from 'react';
import Chapter01 from './chapters/Chapter01';
import Chapter02 from './chapters/Chapter02';
import Chapter03 from './chapters/Chapter03';
import Chapter04 from './chapters/Chapter04';
import Chapter05 from './chapters/Chapter05';
import Chapter06 from './chapters/Chapter06';
import Chapter07 from './chapters/Chapter07';
import './styles/global.css';
import './styles/chapters.css';

const TOTAL_CHAPTERS = 7;

export default function App() {
  const [chapter, setChapter] = useState(() => {
    const saved = localStorage.getItem('quest_chapter');
    const parsed = saved ? parseInt(saved, 10) : 1;
    return Number.isNaN(parsed) ? 1 : Math.min(Math.max(parsed, 1), TOTAL_CHAPTERS);
  });

  const [nickname, setNickname] = useState(() => {
    return localStorage.getItem('quest_nick') || 'Dirty Diana';
  });

  useEffect(() => {
    localStorage.setItem('quest_chapter', String(chapter));
  }, [chapter]);

  useEffect(() => {
    localStorage.setItem('quest_nick', nickname);
  }, [nickname]);

  const handleChapter01Complete = () => {
    setChapter(2);
  };

  const handleChapter02Complete = (chosenNick) => {
    if (chosenNick && chosenNick.trim()) {
      setNickname(chosenNick.trim());
    }
    setChapter(3);
  };

  const handleChapter03Complete = () => {
    setChapter(4);
  };

  const handleChapter04Complete = () => {
    setChapter(5);
  };

  const handleChapter05Complete = () => {
    setChapter(6);
  };

  const handleChapter06Complete = () => {
    setChapter(7);
  };

  const handleResetProgress = () => {
    localStorage.removeItem('quest_chapter');
    localStorage.removeItem('quest_nick');
    localStorage.removeItem('chibardoo_talk_v1');
    setNickname('Dirty Diana');
    setChapter(1);
  };

  return (
    <main className="app-container">
      {chapter === 1 && <Chapter01 onComplete={handleChapter01Complete} />}

      {chapter === 2 && <Chapter02 onComplete={handleChapter02Complete} />}

      {chapter === 3 && (
        <Chapter03
          nickname={nickname}
          onComplete={handleChapter03Complete}
        />
      )}

      {chapter === 4 && (
        <Chapter04
          nickname={nickname}
          onComplete={handleChapter04Complete}
        />
      )}

      {chapter === 5 && (
        <Chapter05
          nickname={nickname}
          onComplete={handleChapter05Complete}
        />
      )}

      {chapter === 6 && (
        <Chapter06
          nickname={nickname}
          onComplete={handleChapter06Complete}
        />
      )}

      {chapter >= 7 && (
        <Chapter07
          nickname={nickname}
          onRestart={handleResetProgress}
        />
      )}
    </main>
  );
}