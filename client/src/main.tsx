import { QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ApiError } from "./api/http";
import App from "./App";
import { AuthProvider } from "./auth/AuthContext";
import "./index.css";

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      // The session expired while the app was open: go back to the sign-in page.
      if (error instanceof ApiError && error.status === 401)
        window.location.assign("/signin");
    },
  }),
  defaultOptions: {
    queries: {
      // Do not retry client errors (404, 401...), only network / server failures.
      retry: (count, error) =>
        !(error instanceof ApiError && error.status < 500 && error.status !== 0) &&
        count < 2,
      refetchOnWindowFocus: false,
    },
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);
