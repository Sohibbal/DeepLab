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

  it('renders HomePage with all 4 menus, interactive showcase tabs, and toggles Dark Mode & Projector Mode', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { name: 'Fondasi Kuat Memahami Cara Kerja Algoritma AI' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Mulai Belajar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Eksplor/i })).toBeInTheDocument();
    expect(screen.queryByText('Praktikum Kecerdasan Buatan TI-2025 (TIS31233)')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Mulai dari AI Klasik' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Simulator Backpropagation' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Modul Pembelajaran' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Cara Kerja Algoritma AI' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Tim Pengembang' })).toBeInTheDocument();
    expect(screen.getByText('M. Sohibbal')).toBeInTheDocument();
    expect(screen.getByText('Muhamad Radityo Pratama')).toBeInTheDocument();
    expect(screen.queryByPlaceholderText(/Cari materi atau istilah/i)).not.toBeInTheDocument();
    // Landing page navbar uses section buttons instead of module routes
    const mainNav = screen.getByRole('navigation', { name: 'Navigasi utama' });
    expect(within(mainNav).getByRole('button', { name: 'Modul Pembelajaran' })).toBeInTheDocument();
    expect(within(mainNav).getByRole('button', { name: 'Cara Kerja Algoritma' })).toBeInTheDocument();
    expect(within(mainNav).getByRole('button', { name: 'Tim Pengembang' })).toBeInTheDocument();
    expect(screen.getAllByText('AI Klasik').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Machine Learning').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Deep Learning').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Generative AI').length).toBeGreaterThan(0);

    // Interactive algorithm showcase tab switches preview panel
    fireEvent.click(screen.getByRole('tab', { name: /Self-Attention/i }));
    expect(screen.getByText(/Pratinjau Heatmap Self-Attention/i)).toBeInTheDocument();

    // Default theme is Dark Mode
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Aktifkan mode terang' }));
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Aktifkan mode gelap' }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    // Search and projector toggle buttons are removed on landing page navbar
    expect(screen.queryByRole('button', { name: 'Cari glosarium' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cari seluruh halaman' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Aktifkan mode proyektor' })).not.toBeInTheDocument();
  });

  it('orders AI Klasik as Persiapan -> Glosarium (A-Z, no search) -> Pengenalan (image placeholder) -> Ruang Masalah', () => {
    renderAt('/ai-klasik');
    expect(screen.getByRole('heading', { name: 'Persiapan Belajar AI Klasik' })).toBeInTheDocument();
    // Mulai Belajar & projector toggle hidden inside module workspace; global search visible
    expect(screen.queryByRole('link', { name: 'Mulai Belajar' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Aktifkan mode proyektor' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cari seluruh halaman' })).toBeInTheDocument();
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

    // Lanjut from Glosarium enters Materi 1: Pengenalan Kecerdasan Buatan with image placeholder, case study & locked Lanjut
    fireEvent.click(screen.getByRole('button', { name: /Lanjut: Materi 1: Pengenalan Kecerdasan Buatan/i }));
    expect(screen.getByRole('heading', { name: 'Pengenalan Kecerdasan Buatan' })).toBeInTheDocument();
    expect(screen.getByText('[PLACEHOLDER GAMBAR]')).toBeInTheDocument();
    expect(screen.getByText('Memilih Pendekatan AI untuk Layanan Kampus')).toBeInTheDocument();

    const nextBtn = screen.getByRole('button', { name: /Lanjut: Materi 2: Masalah dan Ruang Masalah/i });
    expect(nextBtn).toBeDisabled();

    // Solve wacana rumpang checkpoint to unlock Lanjut
    fireEvent.change(screen.getByRole('textbox', { name: 'Isian b1' }), { target: { value: 'konsistensi' } });
    fireEvent.change(screen.getByRole('textbox', { name: 'Isian b2' }), { target: { value: 'soft computing' } });
    fireEvent.click(screen.getByRole('button', { name: 'Periksa Jawaban' }));
    expect(nextBtn).toBeEnabled();

    // Lanjut enters Masalah dan Ruang Masalah
    fireEvent.click(nextBtn);
    expect(screen.getByRole('heading', { level: 1, name: /Masalah dan Ruang Masalah/i })).toBeInTheDocument();
  });

  it('embeds simulators directly inside their respective theory modules, removes model input from chatbot, and gates Mini IDE', async () => {
    renderAt('/deep-learning?tab=simulator&sim=backprop');
    // Resolves directly to the Forward & Backpropagation theory module WITH embedded simulator
    expect(screen.getByRole('heading', { level: 1, name: /Forward Propagation & Backpropagation/i })).toBeInTheDocument();
    expect(await screen.findByText(/Forward & Backpropagation Interaktif/i)).toBeInTheDocument();

    // Mini IDE checkpoint gates Lanjut button until code blanks run and submit correctly
    const nextBtn = screen.getByRole('button', { name: /Lanjut:/i });
    expect(nextBtn).toBeDisabled();
    fireEvent.change(screen.getByRole('textbox', { name: 'Kode kosong b1' }), { target: { value: 'da_dz' } });
    fireEvent.change(screen.getByRole('textbox', { name: 'Kode kosong b2' }), { target: { value: 'lr' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run & Cek Output' }));
    expect(screen.getByText(/Kode berjalan benar/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Submit Jawaban' }));
    expect(nextBtn).toBeEnabled();

    // Open chatbot, confirm Nama Model input is removed, save nickname + API key
    fireEvent.click(screen.getByRole('button', { name: 'Buka Deepy' }));
    expect(screen.queryByText('Nama Model')).not.toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText(/Adi, Rina/i), { target: { value: 'Bima' } });
    fireEvent.change(screen.getByPlaceholderText('gsk_...'), { target: { value: 'gsk_local_test' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan & Mulai Chat' }));

    expect(screen.getByText('Halo Bima!')).toBeInTheDocument();
    expect(screen.getByText(/Fokus: .*Forward Propagation & Backpropagation/)).toBeInTheDocument();
  });

  it('mounts every active simulator cleanly via its owning module route', () => {
    const routes = [
      '/deep-learning?tab=simulator&sim=activation-explorer',
      '/deep-learning?tab=simulator&sim=backprop',
      '/deep-learning?tab=simulator&sim=gradient-descent',
      '/deep-learning?tab=simulator&sim=cnn-stepper',
      '/ai-klasik?tab=simulator&sim=search',
      '/ai-klasik?tab=simulator&sim=fuzzy',
      '/ai-klasik?tab=simulator&sim=perceptron',
      '/machine-learning?tab=simulator&sim=linear-reg',
      '/machine-learning?tab=simulator&sim=knn',
      '/machine-learning?tab=simulator&sim=clustering',
      '/generative-ai?tab=simulator&sim=tokenizer-embedding',
      '/generative-ai?tab=simulator&sim=self-attention',
      '/generative-ai?tab=simulator&sim=sampling-explorer',
      '/generative-ai?tab=simulator&sim=rag-flow',
    ];

    for (const r of routes) {
      const { unmount } = renderAt(r);
      expect(document.body.textContent?.length ?? 0).toBeGreaterThan(50);
      unmount();
    }
  });

  it('keeps identical max-w-6xl main content width across Materi with and without simulators', () => {
    const urls = [
      '/machine-learning?tab=teori&item=ml-pengenalan',
      '/machine-learning?tab=teori&item=ml-jenis',
      '/machine-learning?tab=teori&item=ml-bias-variance',
      '/machine-learning?tab=teori&item=ml-regresi',
      '/generative-ai?tab=teori&item=gen-evolusi',
      '/generative-ai?tab=teori&item=gen-transformer',
    ];

    for (const url of urls) {
      const { unmount } = renderAt(url);
      const article = screen.getByRole('article');
      expect(article.parentElement?.className).toContain('max-w-6xl');
      expect(article.parentElement?.className).not.toContain('max-w-4xl');
      unmount();
    }
  });
});
