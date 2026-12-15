"use client";

import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { theme } from "@/theme/theme";
import { AuthProvider } from "@/lib/auth/AuthContext";
import { NightActionsProvider } from "@/lib/nights/NightActions";
import { SearchProvider } from "@/lib/nights/SearchContext";
import { ToastProvider } from "./Toast";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AppRouterCacheProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <ToastProvider>
            <NightActionsProvider>
              <SearchProvider>{children}</SearchProvider>
            </NightActionsProvider>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
