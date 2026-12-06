import { NavLink, Outlet } from 'react-router';
import { ROUTES } from '../routes';
import { BoxIcon } from './icons';

const TEXTS = {
  brand: 'Estoque',
  navigation: 'Navegação',
  products: 'Produtos',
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
