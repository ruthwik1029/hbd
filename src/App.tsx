import { AppShell } from './components/AppShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExperienceProvider } from './state/experienceStore';

export function App() {
  return (
    <ErrorBoundary>
      <ExperienceProvider>
        <AppShell />
      </ExperienceProvider>
    </ErrorBoundary>
  );
}

export default App;
