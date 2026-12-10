import { NavLink, Outlet } from 'react-router';
import { ROUTES } from '../routes';
import { BoxIcon, ChartIcon, TagIcon, TruckIcon, UserIcon } from './icons';

const TEXTS = {
  brand: 'Estoque',
  navigation: 'Navegação',
  products: 'Produtos',
  categories: 'Categorias',
  suppliers: 'Fornecedores',
  employees: 'Responsáveis',
  reports: 'Relatórios',
};

export function AppLayout() {
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <BoxIcon />
          </span>
          <span>{TEXTS.brand}</span>
        </div>
        <nav className="nav" aria-label={TEXTS.navigation}>
          <NavLink to={ROUTES.products} className={navClass}>
            <BoxIcon />
            {TEXTS.products}
          </NavLink>
          <NavLink to={ROUTES.categories} className={navClass}>
            <TagIcon />
            {TEXTS.categories}
          </NavLink>
          <NavLink to={ROUTES.suppliers} className={navClass}>
            <TruckIcon />
            {TEXTS.suppliers}
          </NavLink>
          <NavLink to={ROUTES.employees} className={navClass}>
            <UserIcon />
            {TEXTS.employees}
          </NavLink>
          <NavLink to={ROUTES.reports} className={navClass}>
            <ChartIcon />
            {TEXTS.reports}
          </NavLink>
        </nav>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}

function navClass({ isActive }: { isActive: boolean }): string {
  return isActive ? 'nav-link active' : 'nav-link';
}
