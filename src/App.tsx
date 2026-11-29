import { RouterProvider } from 'react-router';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { ConcursoProvider } from '@/context/ConcursoContext';
import { router } from '@/router';

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ConcursoProvider>
          <RouterProvider router={router} />
        </ConcursoProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;