import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import Home from './pages/Home';
import AuraShop from './pages/AuraShop';
import Duel from './pages/Duel';
import OnlineDuel from './pages/OnlineDuel';
import Perfil from './pages/Perfil';
import PerfilDetalhado from './pages/PerfilDetalhado';
import Ranking from './pages/Ranking';
import HallDaFama from './pages/HallDaFama';
import Suporte from './pages/Suporte';
import Sobre from './pages/Sobre';
import Clubes from './pages/Clubes';
import Melhorias from './pages/Melhorias';
import Missoes from './pages/Missoes';
import Welcome from './pages/Welcome';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserStoreInit from './lib/UserStoreInit';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
// Add page imports here

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, isAuthenticated, isGuest } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Guest mode — render the app using local storage only
  if (isGuest) {
    return (
      <UserStoreInit>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<AuraShop />} />
          <Route path="/duel" element={<Duel />} />
          <Route path="/duel-online" element={<OnlineDuel />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/perfil-detalhado" element={<PerfilDetalhado />} />
          <Route path="/ranking" element={<Ranking />} />
          <Route path="/hall-da-fama" element={<HallDaFama />} />
          <Route path="/suporte" element={<Suporte />} />
          <Route path="/sobre" element={<Sobre />} />
          <Route path="/clubes" element={<Clubes />} />
          <Route path="/melhorias" element={<Melhorias />} />
          <Route path="/missoes" element={<Missoes />} />
          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </UserStoreInit>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      return <Welcome />;
    }
  }

  // Not authenticated — show welcome / login screen
  if (!isAuthenticated) {
    return <Welcome />;
  }

  // Render the main app
  return (
    <UserStoreInit>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/shop" element={<AuraShop />} />
      <Route path="/duel" element={<Duel />} />
      <Route path="/duel-online" element={<OnlineDuel />} />
      <Route path="/perfil" element={<Perfil />} />
      <Route path="/perfil-detalhado" element={<PerfilDetalhado />} />
      <Route path="/ranking" element={<Ranking />} />
      <Route path="/hall-da-fama" element={<HallDaFama />} />
      <Route path="/suporte" element={<Suporte />} />
      <Route path="/sobre" element={<Sobre />} />
      <Route path="/clubes" element={<Clubes />} />
      <Route path="/melhorias" element={<Melhorias />} />
          <Route path="/missoes" element={<Missoes />} />
      <Route path="*" element={<PageNotFound />} />
      </Routes>
      </UserStoreInit>
      );
      };


      function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App