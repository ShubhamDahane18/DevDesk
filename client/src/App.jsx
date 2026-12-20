import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout.jsx";
import AccessGate from "./features/auth/AccessGate.jsx";
import { AuthProvider } from "./features/auth/AuthProvider.jsx";
import { ToastProvider } from "./services/toast.jsx";

const DashboardPage = lazy(() => import("./features/dashboard/DashboardPage.jsx"));
const IssueDetailsPage = lazy(() => import("./features/issues/IssueDetailsPage.jsx"));
const IssueFormPage = lazy(() => import("./features/issues/IssueFormPage.jsx"));
const IssuesPage = lazy(() => import("./features/issues/IssuesPage.jsx"));

export default function App() {
  return (
    <AuthProvider>
      <AccessGate>
        <BrowserRouter>
          <ToastProvider>
            <Routes>
              <Route element={<AppLayout />}>
                <Route
                  index
                  element={
                    <Suspense fallback={<PageLoading />}>
                      <DashboardPage />
                    </Suspense>
                  }
                />
                <Route
                  path="issues"
                  element={
                    <Suspense fallback={<PageLoading />}>
                      <IssuesPage />
                    </Suspense>
                  }
                />
                <Route
                  path="issues/new"
                  element={
                    <Suspense fallback={<PageLoading />}>
                      <IssueFormPage />
                    </Suspense>
                  }
                />
                <Route
                  path="issues/:id/edit"
                  element={
                    <Suspense fallback={<PageLoading />}>
                      <IssueFormPage />
                    </Suspense>
                  }
                />
                <Route
                  path="issues/:id"
                  element={
                    <Suspense fallback={<PageLoading />}>
                      <IssueDetailsPage />
                    </Suspense>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </ToastProvider>
        </BrowserRouter>
      </AccessGate>
    </AuthProvider>
  );
}

function PageLoading() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-5 py-10 text-center text-sm text-slate-500">
      Loading page...
    </div>
  );
}
