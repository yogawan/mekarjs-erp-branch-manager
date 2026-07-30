import "@/app/globals.css";
import "./ladle.css";
import type { GlobalProvider } from "@ladle/react";
import { ThemeProvider } from "@/contexts/ThemeContext";

export const Provider: GlobalProvider = ({ children }) => (
  <ThemeProvider>{children}</ThemeProvider>
);
