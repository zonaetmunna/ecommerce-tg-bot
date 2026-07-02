import { useLaunchParams, miniApp, useSignal } from '@telegram-apps/sdk-react';
import { AppRoot } from '@telegram-apps/telegram-ui';
import { Navigate, Route, Routes, HashRouter } from 'react-router-dom';
import { routes } from './routes/router';
import { useAuthBootstrap } from '@/lib/auth';
import { useTelegramTheme } from '@/lib/theme';

export function App() {
  const lp = useLaunchParams();
  const isDark = useSignal(miniApp.isDark);
  // Follow the user's Telegram theme (light/dark) across the whole UI.
  useTelegramTheme();
  // Silent background login — catalog is public; authed actions get a token ready.
  useAuthBootstrap();

  return (
    <AppRoot appearance={isDark ? 'dark' : 'light'} platform={['macos', 'ios'].includes(lp.platform) ? 'ios' : 'base'}>
      <HashRouter>
        <Routes>
          {routes.map((route) => (
            <Route key={route.path} {...route} />
          ))}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </HashRouter>
    </AppRoot>
  );
}
