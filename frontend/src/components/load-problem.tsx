const TEXTS = {
  problem: 'Não foi possível carregar',
  retry: 'Tentar de novo',
};

interface LoadProblemProps {
  onRetry: () => void;
}

export function LoadProblem({ onRetry }: LoadProblemProps) {
  return (
    <div className="alert" role="alert">
      <span>{TEXTS.problem}</span>
      <button type="button" className="btn" onClick={onRetry}>
        {TEXTS.retry}
      </button>
    </div>
  );
}
