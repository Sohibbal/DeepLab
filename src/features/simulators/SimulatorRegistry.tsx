import { BackpropSimulator } from './dl/BackpropSimulator';
import { GradientDescentSimulator } from './dl/GradientDescentSimulator';
import { SearchSimulator } from './classic/SearchSimulator';
import { FuzzySimulator } from './classic/FuzzySimulator';
import { PerceptronSimulator } from './classic/PerceptronSimulator';
import { LinearRegressionSimulator } from './ml/LinearRegressionSimulator';
import { EmptyState } from '../../components/ui/States';

export function SimulatorRegistry({ simulatorId }: { simulatorId: string }) {
  switch (simulatorId) {
    case 'backprop':
      return <BackpropSimulator />;
    case 'gradient-descent':
      return <GradientDescentSimulator />;
    case 'search':
      return <SearchSimulator />;
    case 'fuzzy':
      return <FuzzySimulator />;
    case 'perceptron':
      return <PerceptronSimulator />;
    case 'linear-reg':
      return <LinearRegressionSimulator />;
    default:
      return (
        <EmptyState
          title="Simulator dijadwalkan pada Milestone berikutnya"
          description="Arsitektur modul ini sudah terpasang di spesifikasi DeepLab. Untuk saat ini, gunakan tab Persiapan Belajar, Pengenalan & Poin Teori, atau Glosarium Menu yang sudah lengkap."
        />
      );
  }
}
