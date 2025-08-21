import React, { Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { CircularProgress, Box } from '@mui/material';
import Layout from './components/common/Layout';

// Lazy loading components
const Home = React.lazy(() => import('./pages/HomePage'));
const Dashboard = React.lazy(() => import('./pages/DashboardPage'));
const CompanyESGDetail = React.lazy(
  () => import('./pages/CompanyESGDetailPage')
);
const ReportSubmission = React.lazy(
  () => import('./pages/ReportSubmissionPage')
);
const Login = React.lazy(() => import('./pages/LoginPage'));
const NotFound = React.lazy(() => import('./pages/NotFoundPage'));

// Loading component
const PageLoader = () => (
  <Box className="flex justify-center items-center min-h-[60vh]">
    <CircularProgress size={40} className="text-techcombank-red" />
  </Box>
);

export const routes = createBrowserRouter([
  {
    path: '/login',
    element: (
      <Suspense fallback={<PageLoader />}>
        <Login />
      </Suspense>
    ),
  },

  {
    path: '/',
    element: <Layout />,
    errorElement: <NotFound />,
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<PageLoader />}>
            <Home />
          </Suspense>
        ),
      },
      {
        path: 'dashboard',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Dashboard />
          </Suspense>
        ),
      },
      {
        path: 'company/:companyId',
        element: (
          <Suspense fallback={<PageLoader />}>
            <CompanyESGDetail />
          </Suspense>
        ),
      },
      {
        path: 'company/:companyId/esg-details',
        element: (
          <Suspense fallback={<PageLoader />}>
            <CompanyESGDetail />
          </Suspense>
        ),
      },
      {
        path: 'submit-report',
        element: (
          <Suspense fallback={<PageLoader />}>
            <ReportSubmission />
          </Suspense>
        ),
      },
      {
        path: '*',
        element: (
          <Suspense fallback={<PageLoader />}>
            <NotFound />
          </Suspense>
        ),
      },
    ],
  },
]);

export const AppRouter: React.FC = () => {
  return <RouterProvider router={routes} />;
};
