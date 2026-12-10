import { listMonthlyTotals } from '../../api/stock-movements.api';
import { EmptyRow } from '../../components/empty-row';
import { LoadProblem } from '../../components/load-problem';
import { PageHeader } from '../../components/page-header';
import { SkeletonRows } from '../../components/skeleton-rows';
import { useApiResource } from '../../hooks/use-api-resource';
import { MonthlyChart } from './monthly-chart';
import { formatMonth } from './reports.helpers';

const TEXTS = {
  title: 'Relatórios',
  description: 'Unidades que entraram e saíram do estoque nos últimos 12 meses com movimentação.',
  chartTitle: 'Entradas e saídas por mês',
  month: 'Mês',
  entries: 'Entradas',
  exits: 'Saídas',
  empty: 'Nenhuma entrada ou saída',
};

const COLUMNS = 3;

export function ReportsPage() {
  const { resource, reload } = useApiResource(listMonthlyTotals, 'monthly-totals');

  return (
    <div className="page">
      <PageHeader title={TEXTS.title} description={TEXTS.description} />
      {resource.status === 'error' ? (
        <LoadProblem onRetry={reload} />
      ) : (
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">{TEXTS.chartTitle}</h2>
          </div>
          {resource.status === 'ready' && resource.data.length > 0 && (
            <div className="card-body">
              <MonthlyChart months={resource.data} />
            </div>
          )}
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{TEXTS.month}</th>
                  <th className="num">{TEXTS.entries}</th>
                  <th className="num">{TEXTS.exits}</th>
                </tr>
              </thead>
              <tbody>
                {resource.status === 'loading' ? (
                  <SkeletonRows columns={COLUMNS} />
                ) : resource.data.length === 0 ? (
                  <EmptyRow columns={COLUMNS} text={TEXTS.empty} />
                ) : (
                  resource.data.map((month) => (
                    <tr key={month.month}>
                      <td>{formatMonth(month.month)}</td>
                      <td className="num">{month.entries}</td>
                      <td className="num">{month.exits}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
