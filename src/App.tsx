import { ExplorationScene } from './scenes/ExplorationScene';
import { TitleScreen } from './scenes/TitleScreen';
import { useGameStore } from './stores/useGameStore';

export function App() {
  const currentScene = useGameStore((state) => state.currentScene);

  switch (currentScene) {
    case 'EXPLORATION':
    case 'DIALOGUE':
      return <ExplorationScene />;
    case 'TITLE_SCREEN':
    default:
      return <TitleScreen />;
  }
}

export default App;
