import { TopBar } from './ui/TopBar';
import { ParamsPanel } from './ui/ParamsPanel';
import { StudyPanel } from './ui/StudyPanel';
import { ViewportHud } from './ui/ViewportHud';
import { Scene } from './scene/Scene';

export default function App() {
  return (
    <div className="app">
      <TopBar />
      <div className="main">
        <ParamsPanel />
        <main className="viewport">
          <Scene />
          <ViewportHud />
        </main>
        <StudyPanel />
      </div>
    </div>
  );
}
