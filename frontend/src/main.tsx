import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';
import './index.css';
import { theme } from './theme';
import { AppLayout } from './components/AppLayout';
import { HomePage } from './pages/home/HomePage';
import { ProductsPage } from './pages/products/ProductsPage';
import { InspectionBodiesPage } from './pages/inspectionBodies/InspectionBodiesPage';
import { InspectionControlsPage } from './pages/inspectionControls/InspectionControlsPage';
import { InspectionControlReportPage } from './pages/reports/InspectionControlReportPage';
import { InspectionControlDetailReportPage } from './pages/reports/InspectionControlDetailReportPage';
import { NotFoundPage } from './pages/NotFoundPage';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MantineProvider theme={theme} defaultColorScheme="light">
      <Notifications position="top-right" />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route index element={<HomePage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="inspection-bodies" element={<InspectionBodiesPage />} />
            <Route path="inspection-controls" element={<InspectionControlsPage />} />
            <Route path="reports" element={<InspectionControlReportPage />} />
            <Route path="reports/details/:id" element={<InspectionControlDetailReportPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </MantineProvider>
  </StrictMode>,
);
