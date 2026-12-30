import { HashRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './Layout';
import { HomePage } from '../features/home/HomePage';
import { MenuWorkspacePage } from '../features/menu/MenuWorkspacePage';

export function AppRouter() {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/ai-klasik" element={<MenuWorkspacePage menuId="ai-klasik" />} />
          <Route path="/machine-learning" element={<MenuWorkspacePage menuId="machine-learning" />} />
          <Route path="/deep-learning" element={<MenuWorkspacePage menuId="deep-learning" />} />
          <Route path="/generative-ai" element={<MenuWorkspacePage menuId="generative-ai" />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}
