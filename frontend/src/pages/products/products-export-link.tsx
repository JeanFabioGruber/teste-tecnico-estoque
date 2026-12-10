import { PRODUCTS_CSV_URL } from '../../api/api.constants';
import { DownloadIcon } from '../../components/icons';

const TEXTS = {
  exportCsv: 'Exportar CSV',
};

export function ProductsExportLink() {
  return (
    <a className="btn" href={PRODUCTS_CSV_URL} download>
      <DownloadIcon />
      {TEXTS.exportCsv}
    </a>
  );
}
