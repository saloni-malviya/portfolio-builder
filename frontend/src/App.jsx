import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import ProjectsPage from './pages/ProjectsPage';
import GeneratorPage from './pages/GeneratorPage';
import DefaultTemplatePage from './pages/DefaultTemplatePage';
import SavedPortfoliosPage from './pages/SavedPortfoliosPage';
import PrintPortfolioPage from './pages/PrintPortfolioPage';

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/portfolios/:id/print" element={<PrintPortfolioPage />} />
        <Route
          path="*"
          element={
            <Layout>
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/generator" element={<GeneratorPage />} />
                <Route path="/generator/:id" element={<GeneratorPage />} />
                <Route path="/default-template" element={<DefaultTemplatePage />} />
                <Route path="/portfolios" element={<SavedPortfoliosPage />} />
              </Routes>
            </Layout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
