import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MathFormula } from '../../components/math/MathFormula';
import { StepController } from '../../components/math/StepController';
import { Modal } from '../../components/ui/Modal';

describe('shell & math components', () => {
  it('navigates steps and respects boundary disabled states', () => {
    const onChangeIndex = vi.fn();
    const onTogglePlay = vi.fn();
    const onReset = vi.fn();
    const onChangeSpeed = vi.fn();

    const { rerender } = render(
      <StepController
        currentIndex={0}
        totalSteps={4}
        isPlaying={false}
        onChangeIndex={onChangeIndex}
        onTogglePlay={onTogglePlay}
        onReset={onReset}
        speedMs={800}
        onChangeSpeed={onChangeSpeed}
      />,
    );

    expect(screen.getByRole('button', { name: 'Langkah sebelumnya' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Langkah berikutnya' })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: 'Langkah berikutnya' }));
    expect(onChangeIndex).toHaveBeenCalledWith(1);

    fireEvent.click(screen.getByRole('button', { name: 'Langkah terakhir' }));
    expect(onChangeIndex).toHaveBeenCalledWith(3);

    rerender(
      <StepController
        currentIndex={3}
        totalSteps={4}
        isPlaying={false}
        onChangeIndex={onChangeIndex}
        onTogglePlay={onTogglePlay}
        onReset={onReset}
        speedMs={800}
        onChangeSpeed={onChangeSpeed}
      />,
    );

    expect(screen.getByRole('button', { name: 'Langkah berikutnya' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('closes Modal when Escape key is pressed', () => {
    const onClose = vi.fn();
    render(
      <Modal open={true} onClose={onClose} title="Judul Modal">
        <p>Isi modal</p>
      </Modal>,
    );

    expect(screen.getByRole('dialog', { name: 'Judul Modal' })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders KaTeX markup and falls back safely on invalid LaTeX', () => {
    const { container, rerender } = render(<MathFormula latex="z = w \cdot x + b" display />);
    expect(container.querySelector('.katex')).not.toBeNull();

    rerender(<MathFormula latex="\invalid_command{" display />);
    expect(container.textContent).toContain('\\invalid_command{');
  });
});
