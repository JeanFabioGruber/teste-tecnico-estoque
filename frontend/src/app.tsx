import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AppLayout } from './components/app-layout';
import { ProductPage } from './pages/product/product-page';
import { ProductsPage } from './pages/products/products-page';
import { ROUTES } from './routes';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to={ROUTES.products} replace />} />
          <Route path={ROUTES.products} element={<ProductsPage />} />
          <Route path={ROUTES.product} element={<ProductPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
