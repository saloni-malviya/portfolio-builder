import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import ProjectsPage from './pages/ProjectsPage';
import GeneratorPage from './pages/GeneratorPage';
import SavedPortfoliosPage from './pages/SavedPortfoliosPage';
import PrintPortfolioPage from './pages/PrintPortfolioPage';
import PublicPortfolioPage from './pages/PublicPortfolioPage';

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/portfolios/:id/print" element={<PrintPortfolioPage />} />
        <Route path="/share/:shareId" element={<PublicPortfolioPage />} />
        <Route
          path="*"
          element={
            <Layout>
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/generator" element={<GeneratorPage />} />
                <Route path="/generator/:id" element={<GeneratorPage />} />
                <Route path="/portfolios" element={<SavedPortfoliosPage />} />
              </Routes>
            </Layout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
