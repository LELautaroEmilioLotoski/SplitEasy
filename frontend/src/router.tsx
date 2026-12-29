import { createBrowserRouter } from "react-router-dom";
import { MainLayout } from "./layouts/MainLayout";
import { CreateGroupPage } from "./pages/CreateGroupPage";
import { DesignSystemPage } from "./pages/DesignSystemPage";
import { GroupDashboardPage } from "./pages/GroupDashboardPage";
import { HomePage } from "./pages/HomePage";
import { NewExpensePage } from "./pages/NewExpensePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { SettlementsPage } from "./pages/SettlementsPage";

const developmentRoutes = import.meta.env.DEV
  ? [{ path: "/design", element: <DesignSystemPage /> }]
  : [];

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/groups/new", element: <CreateGroupPage /> },
      { path: "/groups/:token", element: <GroupDashboardPage /> },
      { path: "/groups/:token/expenses/new", element: <NewExpensePage /> },
      { path: "/groups/:token/settlements", element: <SettlementsPage /> },
      ...developmentRoutes,
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);