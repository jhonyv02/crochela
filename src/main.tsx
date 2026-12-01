import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CrochelaQuizView } from './components/CrochelaQuizView';
import { MarketingTracking } from './tracking/MarketingTracking';
import './index.css';

function QuizEntry() {
  const [editingPrivacy, setEditingPrivacy] = useState(false);
  return (
    <>
      <CrochelaQuizView onOpenPrivacy={() => setEditingPrivacy(true)} />
      <MarketingTracking route="/quiz" editing={editingPrivacy} onClose={() => setEditingPrivacy(false)} />
    </>
  );
}

const root = createRoot(document.getElementById('root')!);
const isQuiz = window.location.pathname.replace(/\/+$/, '') === '/quiz';

if (isQuiz) {
  // Direct ad traffic only needs the quiz, not the paid app or checkout.
  root.render(<QuizEntry />);
} else {
  void import('./App.tsx').then(({ default: App }) => {
    root.render(<App />);
    // Keep PWA install/update behavior for the app without precaching
    // the entire catalogue on a first visit to the marketing quiz.
    void import('virtual:pwa-register').then(({ registerSW }) => {
      registerSW();
    }).catch(() => {});
  }).catch(() => {
    root.render(<main style={{ padding: 24 }}><p>Não foi possível abrir a Crochela.</p><button onClick={() => window.location.reload()}>Tentar novamente</button></main>);
  });
}
