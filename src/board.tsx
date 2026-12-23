import { createRoot } from 'react-dom/client';

const root = createRoot(document.getElementById('root')!);
if (new URLSearchParams(location.search).get('mode') === 'lite') {
  import('./features/board/Board').then(({ Board }) => root.render(<Board />));
} else {
  root.render(
    <iframe
      title="战术板"
      src="/board-local/index.html"
      allow="fullscreen; clipboard-write"
      style={{ display: 'block', width: '100%', height: '100dvh', border: 0, background: '#0f1923' }}
    />,
  );
}
