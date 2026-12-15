import type { Metadata } from "next";
import NextLink from "next/link";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Container maxWidth={false} sx={{ maxWidth: 472, px: 2, py: 8 }}>
      <Typography variant="h1" sx={{ mb: 2 }}>
        Page not found
      </Typography>
      <Typography sx={{ mb: 3 }}>This page doesn&rsquo;t exist or has moved.</Typography>
      <Button variant="contained" component={NextLink} href="/">
        Go to the home page
      </Button>
    </Container>
  );
}
