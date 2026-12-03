import { useState, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { CrochelaQuizView } from './components/CrochelaQuizView';
import { MarketingTracking } from './tracking/MarketingTracking';
import './index.css';

type QuizProps = { onOpenPrivacy: () => void };

function QuizEntry({ View, route }: { View: ComponentType<QuizProps>; route: string }) {
  const [editingPrivacy, setEditingPrivacy] = useState(false);
  return (
    <>
      <View onOpenPrivacy={() => setEditingPrivacy(true)} />
      <MarketingTracking route={route} editing={editingPrivacy} onClose={() => setEditingPrivacy(false)} />
    </>
  );
}

const root = createRoot(document.getElementById('root')!);
const route = window.location.pathname.replace(/\/+$/, '');

if (route === '/quiz-novo') {
  void import('./components/CrochelaNewQuizView').then(({ CrochelaQuizView: View }) => {
    root.render(<QuizEntry View={View} route={route} />);
  }).catch(showLoadError);
} else if (route === '/quiz') {
  // Direct ad traffic only needs the quiz, not the paid app or checkout.
  root.render(<QuizEntry View={CrochelaQuizView} route={route} />);
} else {
  void import('./App.tsx').then(({ default: App }) => {
    root.render(<App />);
    // Keep PWA install/update behavior for the app without precaching
    // the entire catalogue on a first visit to the marketing quiz.
    void import('virtual:pwa-register').then(({ registerSW }) => {
      registerSW();
    }).catch(() => {});
  }).catch(showLoadError);
}

function showLoadError() {
  root.render(<main style={{ padding: 24 }}><p>Não foi possível abrir a Crochela.</p><button onClick={() => window.location.reload()}>Tentar novamente</button></main>);
}
