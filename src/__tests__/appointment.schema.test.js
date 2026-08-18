import { describe, it, expect } from "vitest";
import { appointmentSchema } from "../features/appointments/validations/appointment.schema";

describe("appointmentSchema", () => {
  const validAppointment = {
    dependency_id: 1,
    scheduled_date: "2026-07-15",
    scheduled_time: "10:00",
    reason: "Necesito orientación vocacional para decidir mi futuro profesional",
  };

  describe("dependency_id", () => {
    it("debería aceptar un ID válido", () => {
      const result = appointmentSchema.safeParse(validAppointment);
      expect(result.success).toBe(true);
    });

    it("debería rechazar un ID no numérico", () => {
      const result = appointmentSchema.safeParse({
        ...validAppointment,
        dependency_id: "abc",
      });
      expect(result.success).toBe(false);
    });

    it("debería rechazar un ID negativo", () => {
      const result = appointmentSchema.safeParse({
        ...validAppointment,
        dependency_id: -1,
      });
      expect(result.success).toBe(false);
    });

    it("debería rechazar un ID cero", () => {
      const result = appointmentSchema.safeParse({
        ...validAppointment,
        dependency_id: 0,
      });
      expect(result.success).toBe(false);
    });
  });

  describe("scheduled_date", () => {
    it("debería aceptar una fecha futura laboral", () => {
      const result = appointmentSchema.safeParse(validAppointment);
      expect(result.success).toBe(true);
    });

    it("debería rechazar fines de semana", () => {
      // Usar 2026-07-12 que es domingo
      const result = appointmentSchema.safeParse({
        ...validAppointment,
        scheduled_date: "2026-07-12",
      });
      expect(result.success).toBe(false);
    });

    it("debería rechazar fechas pasadas", () => {
      const result = appointmentSchema.safeParse({
        ...validAppointment,
        scheduled_date: "2020-01-01",
      });
      expect(result.success).toBe(false);
    });

    it("debería rechazar hoy (mínimo 24h de anticipación)", () => {
      const today = new Date().toISOString().split("T")[0];
      const result = appointmentSchema.safeParse({
        ...validAppointment,
        scheduled_date: today,
      });
      expect(result.success).toBe(false);
    });
  });

  describe("scheduled_time", () => {
    it("debería aceptar hora válida en horario laboral", () => {
      const result = appointmentSchema.safeParse(validAppointment);
      expect(result.success).toBe(true);
    });

    it("debería aceptar hora de inicio (8:00)", () => {
      const result = appointmentSchema.safeParse({
        ...validAppointment,
        scheduled_time: "08:00",
      });
      expect(result.success).toBe(true);
    });

    it("debería aceptar hora límite (16:59)", () => {
      const result = appointmentSchema.safeParse({
        ...validAppointment,
        scheduled_time: "16:59",
      });
      expect(result.success).toBe(true);
    });

    it("debería rechazar hora fuera de horario laboral (17:00)", () => {
      const result = appointmentSchema.safeParse({
        ...validAppointment,
        scheduled_time: "17:00",
      });
      expect(result.success).toBe(false);
    });

    it("debería rechazar hora antes de apertura (7:59)", () => {
      const result = appointmentSchema.safeParse({
        ...validAppointment,
        scheduled_time: "07:59",
      });
      expect(result.success).toBe(false);
    });

    it("debería rechazar formato de hora inválido", () => {
      const result = appointmentSchema.safeParse({
        ...validAppointment,
        scheduled_time: "25:00",
      });
      expect(result.success).toBe(false);
    });

    it("debería rechazar formato sin dos puntos", () => {
      const result = appointmentSchema.safeParse({
        ...validAppointment,
        scheduled_time: "1000",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("reason", () => {
    it("debería aceptar motivo con al menos 10 caracteres", () => {
      const result = appointmentSchema.safeParse(validAppointment);
      expect(result.success).toBe(true);
    });

    it("debería rechazar motivo con menos de 10 caracteres", () => {
      const result = appointmentSchema.safeParse({
        ...validAppointment,
        reason: "Corta",
      });
      expect(result.success).toBe(false);
    });

    it("debería rechazar motivo con más de 500 caracteres", () => {
      const result = appointmentSchema.safeParse({
        ...validAppointment,
        reason: "a".repeat(501),
      });
      expect(result.success).toBe(false);
    });

    it("debería aceptar motivo con exactamente 500 caracteres", () => {
      const result = appointmentSchema.safeParse({
        ...validAppointment,
        reason: "a".repeat(500),
      });
      expect(result.success).toBe(true);
    });
  });

  describe("notes (opcional)", () => {
    it("debería aceptar sin notas", () => {
      const result = appointmentSchema.safeParse(validAppointment);
      expect(result.success).toBe(true);
    });

    it("debería aceptar notas opcionales", () => {
      const result = appointmentSchema.safeParse({
        ...validAppointment,
        notes: "Notas adicionales de la cita",
      });
      expect(result.success).toBe(true);
    });

    it("debería rechazar notas con más de 1000 caracteres", () => {
      const result = appointmentSchema.safeParse({
        ...validAppointment,
        notes: "a".repeat(1001),
      });
      expect(result.success).toBe(false);
    });
  });

  describe("validación completa del formulario", () => {
    it("debería fallar con objeto vacío", () => {
      const result = appointmentSchema.safeParse({});
      expect(result.success).toBe(false);
    });

    it("debería devolver errores específicos por campo", () => {
      const result = appointmentSchema.safeParse({
        dependency_id: 0,
        scheduled_date: "2020-01-01",
        scheduled_time: "20:00",
        reason: "Corto",
      });
      expect(result.success).toBe(false);
      expect(result.error.issues.length).toBeGreaterThanOrEqual(3);
    });
  });
});
