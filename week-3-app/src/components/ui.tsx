"use client";

import { useLanguage } from "@/components/Language";

import { forwardRef, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Skeleton from "@mui/material/Skeleton";
import TextField, { type TextFieldProps } from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Visibility from "@mui/icons-material/VisibilityOutlined";
import VisibilityOff from "@mui/icons-material/VisibilityOffOutlined";
import { layout } from "@/theme/tokens";

/** Centred narrow column for forms (sign up, log in, passwords). */
export function FormPage({ children, width = layout.formMax }: { children: React.ReactNode; width?: number }) {
  return (
    <Container maxWidth={false} sx={{ maxWidth: width + 560, px: 2, py: { xs: 2, sm: 5 } }}>
      <Box className="entry-layout">
        <Box className="entry-art" aria-hidden="true" />
        <Box sx={{ minWidth: 0, alignSelf: "center", p: { xs: 2.5, sm: 5, lg: 6 } }}>{children}</Box>
      </Box>
    </Container>
  );
}

/** Wider container for homes and account. */
export function ContentPage({ children, width = layout.contentMax }: { children: React.ReactNode; width?: number }) {
  return (
    <Container maxWidth={false} sx={{ maxWidth: width + 48, px: { xs: 2, sm: 3 }, py: { xs: 4, sm: 6 } }}>
      {children}
    </Container>
  );
}

export function PageTitle({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <Typography variant="h1" id={id} sx={{ mb: 3 }}>
      {children}
    </Typography>
  );
}

/** Form-level message. role="alert" so screen readers announce it straight away. */
export const FormAlert = forwardRef<HTMLDivElement, { children: React.ReactNode; action?: React.ReactNode }>(
  function FormAlert({ children, action }, ref) {
    return (
      <Alert ref={ref} severity="error" role="alert" tabIndex={-1} action={action} sx={{ mb: 3 }}>
        {children}
      </Alert>
    );
  },
);

export function PasswordField(props: TextFieldProps) {
  const { t } = useLanguage();
  const [show, setShow] = useState(false);
  return (
    <TextField
      {...props}
      type={show ? "text" : "password"}
      slotProps={{
        ...props.slotProps,
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                aria-label={show ? t("Hide password") : t("Show password")}
                aria-pressed={show}
                onClick={() => setShow((s) => !s)}
                edge="end"
                sx={{ width: 44, height: 44 }}
              >
                {show ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}

/** Full-page error with a retry button (FR-10.5). */
export function LoadError({ onRetry, message = "Couldn't load your home page. Try again." }: { onRetry: () => void; message?: string }) {
  const { t } = useLanguage();
  return (
    <ContentPage width={640}>
      <Alert
        severity="error"
        role="alert"
        action={
          <Button color="inherit" onClick={onRetry} sx={{ minHeight: 40 }}>
            {t("Try again")}
          </Button>
        }
      >
        {message}
      </Alert>
    </ContentPage>
  );
}

/** Skeleton that keeps the home layout while data loads (FR-10.5). */
export function HomeSkeleton() {
  const { t } = useLanguage();
  return (
    <ContentPage>
      <Box aria-busy="true" aria-live="polite">
        <span className="visually-hidden">{t("Loading…")}</span>
        <Skeleton variant="text" width="50%" height={48} sx={{ mb: 3 }} />
        <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", md: "7fr 5fr" } }}>
          <Skeleton variant="rounded" height={260} />
          <Skeleton variant="rounded" height={140} />
        </Box>
      </Box>
    </ContentPage>
  );
}

export function FormSkeleton() {
  const { t } = useLanguage();
  return (
    <FormPage>
      <Box aria-busy="true">
        <span className="visually-hidden">{t("Loading…")}</span>
        <Skeleton variant="text" width="60%" height={44} sx={{ mb: 3 }} />
        <Skeleton variant="rounded" height={56} sx={{ mb: 2 }} />
        <Skeleton variant="rounded" height={56} sx={{ mb: 2 }} />
        <Skeleton variant="rounded" height={48} />
      </Box>
    </FormPage>
  );
}
