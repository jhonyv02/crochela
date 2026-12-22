import { useState, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { CrochelaQuizView } from './components/CrochelaQuizView';
import { MarketingTracking } from './tracking/MarketingTracking';
import { getConsent } from './tracking/browser';
import { hasSeenVexaLatamNotice } from './tracking/vexaLatam';
import { legacyLatamDestination } from './tracking/latamRoute';
import './quiz.css';

type EntryOptions = { started?: boolean; sound?: boolean; privacy?: boolean };
type QuizProps = { onOpenPrivacy: () => void; initialStarted?: boolean; initialSound?: boolean };

function QuizEntry({ View, route, options }: { View: ComponentType<QuizProps>; route: string; options: EntryOptions }) {
  const [editingPrivacy, setEditingPrivacy] = useState(() => Boolean(options.privacy) || (route === '/quiz-latam' && getConsent() === null && !hasSeenVexaLatamNotice()));
  return (
    <>
      <View onOpenPrivacy={() => setEditingPrivacy(true)} initialStarted={options.started} initialSound={options.sound} />
      <MarketingTracking route={route} editing={editingPrivacy} onClose={() => setEditingPrivacy(false)} />
    </>
  );
}

export function mount(options: EntryOptions = {}) {
  const destination = legacyLatamDestination(window.location.pathname, window.location.search, window.location.hash);
  if (destination) { window.location.replace(destination); return; }
  const root = createRoot(document.getElementById('root')!);
  const route = window.location.pathname.replace(/\/+$/, '');
  function showLoadError() {
    root.render(<main style={{ padding: 24 }}><p>{route === '/quiz-latam' ? 'No se pudo abrir Crochela.' : 'Não foi possível abrir a Crochela.'}</p><button onClick={() => window.location.reload()}>{route === '/quiz-latam' ? 'Intentar de nuevo' : 'Tentar novamente'}</button></main>);
  }
  if (route === '/quiz-novo') {
    void import('./components/CrochelaNewQuizView').then(({ CrochelaQuizView: View }) => {
      root.render(<QuizEntry View={View} route={route} options={options} />);
    }).catch(showLoadError);
  } else if (route === '/quiz-latam') {
    void import('./components/LatamConversionQuiz').then(({ LatamConversionQuiz: View }) => {
      root.render(<QuizEntry View={View} route="/quiz-latam" options={options} />);
    }).catch(showLoadError);
  } else if (route === '/quiz') {
    root.render(<QuizEntry View={CrochelaQuizView} route="/quiz" options={options} />);
  } else {
    void import('./App.tsx').then(({ default: App }) => {
      root.render(<App />);
      void import('virtual:pwa-register').then(({ registerSW }) => {
        registerSW();
      }).catch(() => {});
    }).catch(showLoadError);
  }
}
