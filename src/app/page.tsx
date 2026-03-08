'use client';

import { useState } from 'react';
import styles from './page.module.css';
import { staticTopics } from '@/data/topics';

export default function Home() {
  const [inputText, setInputText] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentMode, setCurrentMode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAction = async (mode: string) => {
    if (!inputText.trim()) {
      setError('Please enter a topic or subject first.');
      return;
    }

    setIsLoading(true);
    setResponse('');
    setError(null);
    setCurrentMode(mode);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: inputText, mode }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong processing your request');
      }

      setResponse(data.reply);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <main className={styles.main}>

        {/* Header Section */}
        <header className={styles.header}>
          <h1 className={styles.title}>MidwiferyLicensure+</h1>
          <p className={styles.subtitle}>On-demand expert topics, quizzes, and board review</p>
        </header>

        {/* Input & Actions */}
        <section className={`${styles.inputSection} glass`}>
          <div className={styles.inputWrapper}>
            <label className={styles.inputLabel}>Enter Midwifery Concept or Subject</label>
            <input
              className={styles.textArea}
              placeholder="e.g. Postpartum Hemorrhage, Fetal Heart Monitoring, Preeclampsia..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleAction('topic');
                }
              }}
            />
            {/* Display Available Offline Topics */}
            <div className={styles.offlineTopics}>
              <span style={{ fontSize: '0.85rem', color: '#64748b', marginRight: '0.5rem', alignSelf: 'center' }}>
                Offline Topics Available:
              </span>
              {staticTopics.map((item, idx) => (
                <button
                  key={idx}
                  className={styles.topicTag}
                  onClick={() => setInputText(item.topic)}
                  title={`Category: ${item.category}`}
                >
                  {item.topic}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.buttonGrid}>
            <button
              className={`${styles.actionButton} ${styles.btnTopic}`}
              onClick={() => handleAction('topic')}
              disabled={isLoading}
            >
              Learn Topic Instructively
            </button>
            <button
              className={`${styles.actionButton} ${styles.btnReview}`}
              onClick={() => handleAction('review')}
              disabled={isLoading}
            >
              Generate Cheat Sheet
            </button>
            <button
              className={`${styles.actionButton} ${styles.btnQuiz}`}
              onClick={() => handleAction('quiz')}
              disabled={isLoading}
            >
              Take 5-Question Quiz
            </button>
          </div>
        </section>

        {/* Response Section */}
        {(isLoading || response || error) && (
          <section className={`${styles.responseSection} glass`}>
            {isLoading ? (
              <div className={styles.loading}>
                <div className={styles.spinner}></div>
                <span>Generating clinical insights...</span>
              </div>
            ) : error ? (
              <div style={{ color: '#e11d48', textAlign: 'center', fontWeight: '500' }}>
                <p><strong>Error:</strong> {error}</p>
              </div>
            ) : (
              <>
                <div className={styles.responseHeader}>
                  <span className={styles.responseTitle}>Licensure Materials</span>
                  {currentMode && (
                    <span className={styles.modeBadge}>
                      {currentMode === 'topic' ? 'Instructor Mode' :
                        currentMode === 'review' ? 'Cheat Sheet' : 'Board Quiz'}
                    </span>
                  )}
                </div>
                <div className={styles.responseContent}>{response}</div>
              </>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
