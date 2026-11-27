 import { createBrowserRouter } from "react-router";
import { lazy, Suspense } from "react";

// Loading ko lazy mat karo, kyunki ye Suspense fallback hai.
import Loading from "../components/Loading";

const TermAndCondition = lazy(() => import("../components/TermAndCondition"));
const PublicLayout = lazy(() => import("../components/PublicLayout"));
const NotFound = lazy(() => import("../components/NotFound"));

const Login = lazy(() => import("../features/auth/pages/Login"));
const Register = lazy(() => import("../features/auth/pages/Register"));

const MainLayout = lazy(() => import("../components/MainLayout"));
const GetMe = lazy(() => import("../features/auth/pages/GetMe"));
const ProtectedRoutes = lazy(() => import("../components/ProtectedRoutes"));

const Home = lazy(() => import("../features/interview/ui/Home"));
const Interview = lazy(() => import("../features/interview/ui/Interview"));

const AppRoutes = createBrowserRouter([
  {
    path: "*",
    element: <NotFound />,
  },

  {
    path: "/",
    element: <PublicLayout />,
    children: [
      {
        index: true,
        element: <Login />,
      },
      {
        path: "register",
        element: <Register />,
      },
      {
        path: "term-condition",
        element: <TermAndCondition />,
      },
    ],
  },

  {
    element: <ProtectedRoutes />,
    children: [
      {
        path: "/dashboard",
        element: <MainLayout />,
        children: [
          {
            path: "home",
            element: <Home />,
          },
          {
            path: "profile",
            element: <GetMe />,
          },
          {
            path: "interview/:interviewId",
            element: <Interview />,
          },
        ],
      },
    ],
  },
]);

export default AppRoutes;