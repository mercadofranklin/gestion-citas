import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ErrorBoundary from "../shared/components/ErrorBoundary";

describe("ErrorBoundary Component", () => {
  it("debería renderizar children cuando no hay error", () => {
    render(
      <ErrorBoundary>
        <div>Contenido normal</div>
      </ErrorBoundary>
    );

    expect(screen.getByText("Contenido normal")).toBeInTheDocument();
  });

  it("debería renderizar fallback cuando hay un error", () => {
    const ThrowError = () => {
      throw new Error("Error de prueba");
    };

    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    );

    expect(screen.getByText(/algo salió mal/i)).toBeInTheDocument();
  });

  it("debería tener botón de reintentar", () => {
    const ThrowError = () => {
      throw new Error("Error de prueba");
    };

    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    );

    expect(screen.getByRole("button", { name: /reintentar/i })).toBeInTheDocument();
  });
});
