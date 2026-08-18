import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useAppointments } from "../features/appointments/hooks/useAppointments";

// Mock del contexto de autenticación
vi.mock("../providers/AuthProvider", () => ({
  useAuth: () => ({
    user: { id: "user-123" },
    profile: { dependency_id: 1 },
    isAprendiz: vi.fn().mockReturnValue(true),
  }),
}));

// Mock del repositorio
vi.mock("../features/appointments/api/appointments.repository", () => ({
  AppointmentRepository: {
    fetch: vi.fn().mockResolvedValue([]),
    create: vi.fn().mockResolvedValue({ id: 1 }),
    update: vi.fn().mockResolvedValue({ id: 1 }),
    checkAvailability: vi.fn().mockResolvedValue(true),
    countPending: vi.fn().mockResolvedValue(2),
    fetchApprenticeHistory: vi.fn().mockResolvedValue([]),
  },
}));

describe("useAppointments", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("debería inicializar con estado idle", () => {
    const { result } = renderHook(() => useAppointments());

    expect(result.current.status).toBe("idle");
    expect(result.current.appointments).toEqual([]);
    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isCreating).toBe(false);
  });

  it("debería tener todas las funciones necesarias", () => {
    const { result } = renderHook(() => useAppointments());

    expect(typeof result.current.fetchAppointments).toBe("function");
    expect(typeof result.current.createAppointment).toBe("function");
    expect(typeof result.current.updateAppointment).toBe("function");
    expect(typeof result.current.updateStatus).toBe("function");
    expect(typeof result.current.cancelAppointment).toBe("function");
  });

  it("debería inicializar filtros de búsqueda vacíos", () => {
    const { result } = renderHook(() => useAppointments());

    expect(result.current.searchFilters).toEqual({
      query: "",
      documentNumber: "",
      fullName: "",
      dateFrom: "",
      dateTo: "",
      status: "",
    });
  });

  it("debería actualizar filtros de búsqueda", async () => {
    const { result } = renderHook(() => useAppointments());

    act(() => {
      result.current.updateSearchFilters({ query: "Juan" });
    });

    expect(result.current.searchFilters.query).toBe("Juan");
  });

  it("debería limpiar filtros de búsqueda", async () => {
    const { result } = renderHook(() => useAppointments());

    act(() => {
      result.current.updateSearchFilters({ query: "Juan" });
    });

    act(() => {
      result.current.clearSearchFilters();
    });

    expect(result.current.searchFilters.query).toBe("");
  });
});
