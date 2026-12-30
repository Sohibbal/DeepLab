import { lazy, Suspense } from 'react';
import { EmptyState, LoadingState } from '../../components/ui/States';

const BackpropSimulator = lazy(() =>
  import('./dl/BackpropSimulator').then((m) => ({ default: m.BackpropSimulator })),
);
const GradientDescentSimulator = lazy(() =>
  import('./dl/GradientDescentSimulator').then((m) => ({ default: m.GradientDescentSimulator })),
);
const ActivationExplorerSimulator = lazy(() =>
  import('./dl/ActivationExplorerSimulator').then((m) => ({
    default: m.ActivationExplorerSimulator,
  })),
);
const CnnStepperSimulator = lazy(() =>
  import('./dl/CnnStepperSimulator').then((m) => ({ default: m.CnnStepperSimulator })),
);
const SearchSimulator = lazy(() =>
  import('./classic/SearchSimulator').then((m) => ({ default: m.SearchSimulator })),
);
const FuzzySimulator = lazy(() =>
  import('./classic/FuzzySimulator').then((m) => ({ default: m.FuzzySimulator })),
);
const PerceptronSimulator = lazy(() =>
  import('./classic/PerceptronSimulator').then((m) => ({ default: m.PerceptronSimulator })),
);
const LinearRegressionSimulator = lazy(() =>
  import('./ml/LinearRegressionSimulator').then((m) => ({ default: m.LinearRegressionSimulator })),
);
const KnnSimulator = lazy(() =>
  import('./ml/KnnSimulator').then((m) => ({ default: m.KnnSimulator })),
);
const ConfusionMatrixSimulator = lazy(() =>
  import('./ml/ConfusionMatrixSimulator').then((m) => ({ default: m.ConfusionMatrixSimulator })),
);
const ClusteringSimulator = lazy(() =>
  import('./ml/ClusteringSimulator').then((m) => ({ default: m.ClusteringSimulator })),
);
const TokenizerEmbeddingSimulator = lazy(() =>
  import('./genai/TokenizerEmbeddingSimulator').then((m) => ({
    default: m.TokenizerEmbeddingSimulator,
  })),
);
const SelfAttentionSimulator = lazy(() =>
  import('./genai/SelfAttentionSimulator').then((m) => ({
    default: m.SelfAttentionSimulator,
  })),
);
const SamplingSimulator = lazy(() =>
  import('./genai/SamplingSimulator').then((m) => ({ default: m.SamplingSimulator })),
);
const RagFlowSimulator = lazy(() =>
  import('./genai/RagFlowSimulator').then((m) => ({ default: m.RagFlowSimulator })),
);

export function SimulatorRegistry({ simulatorId }: { simulatorId: string }) {
  let content;
  switch (simulatorId) {
    case 'backprop':
      content = <BackpropSimulator />;
      break;
    case 'gradient-descent':
      content = <GradientDescentSimulator />;
      break;
    case 'activation-explorer':
      content = <ActivationExplorerSimulator />;
      break;
    case 'cnn-stepper':
      content = <CnnStepperSimulator />;
      break;
    case 'search':
      content = <SearchSimulator />;
      break;
    case 'fuzzy':
      content = <FuzzySimulator />;
      break;
    case 'perceptron':
      content = <PerceptronSimulator />;
      break;
    case 'linear-reg':
      content = <LinearRegressionSimulator />;
      break;
    case 'knn':
      content = <KnnSimulator />;
      break;
    case 'confusion-matrix':
      content = <ConfusionMatrixSimulator />;
      break;
    case 'clustering':
      content = <ClusteringSimulator />;
      break;
    case 'tokenizer-embedding':
      content = <TokenizerEmbeddingSimulator />;
      break;
    case 'self-attention':
      content = <SelfAttentionSimulator />;
      break;
    case 'sampling-explorer':
      content = <SamplingSimulator />;
      break;
    case 'rag-flow':
      content = <RagFlowSimulator />;
      break;
    default:
      return (
        <EmptyState
          title="Simulator dijadwalkan pada Milestone berikutnya"
          description="Arsitektur modul ini sudah terpasang di spesifikasi DeepLab. Untuk saat ini, gunakan materi teori, studi kasus, dan uji pemahaman yang sudah lengkap."
        />
      );
  }

  return <Suspense fallback={<LoadingState message="Memuat simulator interaktif..." />}>{content}</Suspense>;
}
