import { LocalBoard } from './features/board/LocalBoard';
import { createRoot } from 'react-dom/client';

const root = createRoot(document.getElementById('root')!);
if (new URLSearchParams(location.search).get('mode') === 'lite') {
  import('./features/board/Board').then(({ Board }) => root.render(<Board />));
} else {
  root.render(<LocalBoard />);
}
