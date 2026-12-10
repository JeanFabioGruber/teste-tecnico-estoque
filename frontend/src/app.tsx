import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AppLayout } from './components/app-layout';
import { CategoriesPage } from './pages/categories/categories-page';
import { EmployeesPage } from './pages/employees/employees-page';
import { ProductPage } from './pages/product/product-page';
import { ReportsPage } from './pages/reports/reports-page';
import { ProductsPage } from './pages/products/products-page';
import { SuppliersPage } from './pages/suppliers/suppliers-page';
import { ROUTES } from './routes';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to={ROUTES.products} replace />} />
          <Route path={ROUTES.products} element={<ProductsPage />} />
          <Route path={ROUTES.product} element={<ProductPage />} />
          <Route path={ROUTES.categories} element={<CategoriesPage />} />
          <Route path={ROUTES.suppliers} element={<SuppliersPage />} />
          <Route path={ROUTES.employees} element={<EmployeesPage />} />
          <Route path={ROUTES.reports} element={<ReportsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
