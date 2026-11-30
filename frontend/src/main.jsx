import { createRoot } from "react-dom/client";
import { Suspense } from "react";
import "./index.css";

import { RouterProvider } from "react-router";
import AppRoutes from "./app/AppRouter.jsx";

import { Provider } from "react-redux";
import { store } from "./app/store.js";

import AuthInitializer from "./components/AuthInitializer.jsx";
import Loading from "./components/Loading.jsx";

createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <AuthInitializer />

    <Suspense fallback={<Loading />}>
      <RouterProvider router={AppRoutes} />
    </Suspense>
  </Provider>
);