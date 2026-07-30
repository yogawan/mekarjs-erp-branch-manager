import { type RenderOptions, render } from "@testing-library/react";
import type { ReactElement } from "react";
import { ThemeProvider } from "@/contexts/ThemeContext";

const localStorageMock: Record<string, string> = {};

beforeAll(() => {
  Object.defineProperty(globalThis, "localStorage", {
    value: {
      getItem: (key: string) => localStorageMock[key] ?? null,
      setItem: (key: string, value: string) => {
        localStorageMock[key] = value;
      },
      removeItem: (key: string) => {
        delete localStorageMock[key];
      },
      clear: () => {
        for (const k of Object.keys(localStorageMock))
          delete localStorageMock[k];
      },
    },
    writable: true,
  });
});

function AllProviders({ children }: { children: React.ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}

function customRender(
  ui: ReactElement,
  options?: Omit<RenderOptions, "wrapper">,
) {
  return render(ui, { wrapper: AllProviders, ...options });
}

export * from "@testing-library/react";
export { customRender as render };
