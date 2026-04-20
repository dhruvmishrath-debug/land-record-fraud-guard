import { Toaster } from "@/components/ui/sonner";
import {
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { RoleProvider } from "./context/RoleContext";
import AdminPage from "./pages/AdminPage";
import DashboardPage from "./pages/DashboardPage";
import DisputesPage from "./pages/DisputesPage";
import NewDisputePage from "./pages/NewDisputePage";
import NewTransferPage from "./pages/NewTransferPage";
import NotificationsPage from "./pages/NotificationsPage";
import RecordDetailPage from "./pages/RecordDetailPage";
import RecordsPage from "./pages/RecordsPage";
import TransfersPage from "./pages/TransfersPage";
import VerifierPage from "./pages/VerifierPage";

// Root route
const rootRoute = createRootRoute();

// Routes
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: DashboardPage,
});

const recordsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/records",
  component: RecordsPage,
});

const recordDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/records/$id",
  component: RecordDetailPage,
});

const transfersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/transfers",
  component: TransfersPage,
});

const newTransferRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/transfers/new",
  component: NewTransferPage,
});

const verifierRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/verifier",
  component: VerifierPage,
});

const disputesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/disputes",
  component: DisputesPage,
});

const newDisputeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/disputes/new",
  component: NewDisputePage,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminPage,
});

const notificationsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/notifications",
  component: NotificationsPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  recordsRoute,
  recordDetailRoute,
  transfersRoute,
  newTransferRoute,
  verifierRoute,
  disputesRoute,
  newDisputeRoute,
  adminRoute,
  notificationsRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <RoleProvider>
      <RouterProvider router={router} />
      <Toaster position="top-right" richColors />
    </RoleProvider>
  );
}
