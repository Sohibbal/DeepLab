import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from '../../app/AppContext';
import { Layout } from '../../app/Layout';
import { HomePage } from '../../features/home/HomePage';
import { MenuWorkspacePage } from '../../features/menu/MenuWorkspacePage';

function renderAt(path: string) {
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={[path]}>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/ai-klasik" element={<MenuWorkspacePage menuId="ai-klasik" />} />
            <Route path="/machine-learning" element={<MenuWorkspacePage menuId="machine-learning" />} />
            <Route path="/deep-learning" element={<MenuWorkspacePage menuId="deep-learning" />} />
            <Route path="/generative-ai" element={<MenuWorkspacePage menuId="generative-ai" />} />
          </Routes>
        </Layout>
      </MemoryRouter>
    </AppProvider>,
  );
}

describe('DeepLab integration & delivery gate', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders HomePage with all 4 menus and toggles Dark Mode & Projector Mode', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { name: 'Laboratorium Interaktif Kecerdasan Buatan' })).toBeInTheDocument();
    expect(screen.getAllByText('AI Klasik').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Machine Learning').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Deep Learning').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Generative AI').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: 'Aktifkan mode gelap' }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Aktifkan mode terang' }));
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: 'Aktifkan mode proyektor' }));
    expect(document.documentElement.classList.contains('projector-mode')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Keluar mode proyektor' }));
    expect(document.documentElement.classList.contains('projector-mode')).toBe(false);
  });

  it('orders AI Klasik as Persiapan -> Glosarium (A-Z, no search) -> Pengenalan (image placeholder) -> Ruang Masalah', () => {
    renderAt('/ai-klasik');
    expect(screen.getByRole('heading', { name: 'Persiapan Belajar AI Klasik' })).toBeInTheDocument();
    // Breadcrumb text removed
    expect(screen.queryByRole('link', { name: 'Beranda' })).not.toBeInTheDocument();

    // Lanjut from Persiapan enters Glosarium
    fireEvent.click(screen.getByRole('button', { name: /Lanjut: Glosarium/i }));
    expect(screen.getByRole('heading', { name: 'Glosarium AI Klasik' })).toBeInTheDocument();
    // No search bar inside glossary main content
    const main = screen.getByRole('main');
    expect(within(main).queryByPlaceholderText(/Cari istilah/i)).not.toBeInTheDocument();
    // Terms sorted alphabetically (Belief... before Terpisah Secara Linear)
    const termHeadings = within(main).getAllByRole('heading', { level: 2 }).map((h) => h.textContent ?? '').filter((t) => t.includes('('));
    expect(termHeadings[0]).toContain('Belief dan Plausibility');
    expect(termHeadings[termHeadings.length - 1]).toContain('Terpisah Secara Linear');

    // Lanjut from Glosarium enters Pengenalan Kecerdasan Buatan with image placeholder
    fireEvent.click(screen.getByRole('button', { name: /Lanjut: Pengenalan Kecerdasan Buatan/i }));
    expect(screen.getByRole('heading', { name: 'Pengenalan Kecerdasan Buatan' })).toBeInTheDocument();
    expect(screen.getByText('[PLACEHOLDER GAMBAR]')).toBeInTheDocument();

    // Lanjut enters Masalah dan Ruang Masalah
    fireEvent.click(screen.getByRole('button', { name: /Lanjut: Masalah dan Ruang Masalah/i }));
    expect(screen.getByRole('heading', { name: /Masalah dan Ruang Masalah/i })).toBeInTheDocument();
  });

  it('embeds simulators directly inside their respective theory modules and keeps chatbot isolated', () => {
    renderAt('/deep-learning?tab=simulator&sim=backprop');
    // Resolves directly to the Forward & Backpropagation theory module WITH embedded simulator
    expect(screen.getByRole('heading', { name: /Forward Propagation dan Backpropagation/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Forward & Backpropagation Interaktif/i })).toBeInTheDocument();

    // Open chatbot, save nickname + API key, verify focus is isolated to this exact module
    fireEvent.click(screen.getByRole('button', { name: 'Buka asisten chatbot modul' }));
    fireEvent.change(screen.getByPlaceholderText(/Adi, Rina/i), { target: { value: 'Bima' } });
    fireEvent.change(screen.getByPlaceholderText('gsk_...'), { target: { value: 'gsk_local_test' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan & Mulai Chat' }));

    expect(screen.getByText('Halo Bima!')).toBeInTheDocument();
    expect(screen.getByText(/Fokus: Forward Propagation dan Backpropagation/)).toBeInTheDocument();
  });

  it('mounts every active simulator cleanly via its owning module route', () => {
    const routes = [
      '/deep-learning?tab=simulator&sim=backprop',
      '/deep-learning?tab=simulator&sim=gradient-descent',
      '/ai-klasik?tab=simulator&sim=search',
      '/ai-klasik?tab=simulator&sim=fuzzy',
      '/ai-klasik?tab=simulator&sim=perceptron',
      '/machine-learning?tab=simulator&sim=linear-reg',
      '/generative-ai?tab=teori',
    ];

    for (const r of routes) {
      const { unmount } = renderAt(r);
      expect(document.body.textContent?.length ?? 0).toBeGreaterThan(50);
      unmount();
    }
  });
});
