import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";
import { PasswordGuard } from "@/components/password-guard.component";
import Layout from "@/templates/layout.template";

const DashboardPage = lazy(() => import("@/pages/dashboard"));
const UserPage = lazy(() => import("@/pages/users"));
const TimekeepingPage = lazy(() => import("@/pages/timekeeping"));
const LichKhttsPage = lazy(() => import("@/pages/khtts/lich-khtts"));
const KhttsPage = lazy(() => import("@/pages/khtts/khtts"));
const YouTubeDownloaderPage = lazy(() => import("@/pages/tools/youtube"));
const JsonFormatPage = lazy(() => import("@/pages/tools/json-format"));
const WordToPdfPage = lazy(
  () => import("@/pages/tools/convert/word-to-pdf.page"),
);
const PdfToWordPage = lazy(
  () => import("@/pages/tools/convert/pdf-to-word.page"),
);
const ExcelToWordPage = lazy(
  () => import("@/pages/tools/convert/excel-to-word.page"),
);
const TranslatePdfPage = lazy(
  () => import("@/pages/tools/convert/translate-pdf.page"),
);

const RouteFallback = () => (
  <div className="flex min-h-32 items-center justify-center text-sm text-muted-foreground">
    Đang tải...
  </div>
);

const LazyPage = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<RouteFallback />}>{children}</Suspense>
);

const router = createBrowserRouter([
  // Public

  // Private
  {
    element: <Layout></Layout>,
    children: [
      {
        element: (
          <LazyPage>
            <DashboardPage />
          </LazyPage>
        ),
        path: "/",
      },
      {
        element: (
          <PasswordGuard
            expectedHash={import.meta.env.VITE_USERS_PASSWORD_HASH}
            storageKey="hdnd_users_unlocked"
            title="Bảo mật trang nhân sự"
            description="Nhập mật khẩu trang web để truy cập quản lý người dùng."
          >
            <LazyPage>
              <UserPage />
            </LazyPage>
          </PasswordGuard>
        ),
        path: "/users",
      },
      {
        element: (
          <LazyPage>
            <TimekeepingPage />
          </LazyPage>
        ),
        path: "/files/timekeeping",
      },
      {
        element: (
          <LazyPage>
            <KhttsPage />
          </LazyPage>
        ),
        path: "/files/khtts",
      },
      {
        element: (
          <LazyPage>
            <LichKhttsPage />
          </LazyPage>
        ),
        path: "/files/lich-khtts",
      },
      {
        element: (
          <LazyPage>
            <YouTubeDownloaderPage />
          </LazyPage>
        ),
        path: "/tools/youtube",
      },
      {
        element: (
          <LazyPage>
            <JsonFormatPage />
          </LazyPage>
        ),
        path: "/tools/json-format",
      },
      {
        element: (
          <LazyPage>
            <WordToPdfPage />
          </LazyPage>
        ),
        path: "/tools/convert/word-to-pdf",
      },
      {
        element: (
          <LazyPage>
            <PdfToWordPage />
          </LazyPage>
        ),
        path: "/tools/convert/pdf-to-word",
      },
      {
        element: (
          <LazyPage>
            <ExcelToWordPage />
          </LazyPage>
        ),
        path: "/tools/convert/excel-to-word",
      },
      {
        element: (
          <LazyPage>
            <TranslatePdfPage />
          </LazyPage>
        ),
        path: "/tools/convert/translate-pdf",
      },
    ],
  },
]);

export default router;
