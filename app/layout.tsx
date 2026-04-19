import type { Metadata } from "next";
import { ColorSchemeScript, MantineProvider, createTheme } from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import "./globals.css";

const theme = createTheme({
  colors: {
    brand: [
      "#f4f0eb",
      "#e8dfd1",
      "#dccfb7",
      "#d0be9d",
      "#c4ae83",
      "#b89e69",
      "#8b7550",
      "#6B4423",
      "#4d3119",
      "#331f0f",
    ],
    green: [
      "#f0f8e8",
      "#e0f1d1",
      "#d0eaba",
      "#c0e3a3",
      "#b0dc8c",
      "#a0d575",
      "#8ac75e",
      "#7CB342",
      "#5d872f",
      "#3e5a1f",
    ],
  },
  primaryColor: "brand",
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  headings: {
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  },
});

export const metadata: Metadata = {
  title: "CFVA - Sistema de Registro de Visitantes",
  description:
    "Sistema web para registro y gestión de visitantes de CFVA, desarrollado con Next.js y Firebase.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <ColorSchemeScript />
      </head>
      <body>
        <MantineProvider theme={theme}>
          <Notifications />
          {children}
        </MantineProvider>
      </body>
    </html>
  );
}
