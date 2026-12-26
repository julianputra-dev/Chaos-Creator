import { BattleScene } from './scenes/BattleScene';
import { ExplorationScene } from './scenes/ExplorationScene';
import { GameOverScene } from './scenes/GameOverScene';
import { TitleScreen } from './scenes/TitleScreen';
import { useGameStore } from './stores/useGameStore';

export function App() {
  const currentScene = useGameStore((state) => state.currentScene);

  switch (currentScene) {
    case 'EXPLORATION':
    case 'DIALOGUE':
      return <ExplorationScene />;
    case 'BATTLE':
      return <BattleScene />;
    case 'GAME_OVER':
      return <GameOverScene />;
    case 'TITLE_SCREEN':
    default:
      return <TitleScreen />;
  }
}

export default App;
