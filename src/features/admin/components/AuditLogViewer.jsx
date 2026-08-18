import { useEffect, useState } from "react";
import { useAdmin } from "../hooks/useAdmin";
import { Clock, User, ArrowRight, Filter, X, ChevronDown, ChevronUp, CheckCircle, XCircle, AlertTriangle } from "lucide-react";

const ACTIONS_CONFIG = {
    CREATE_USER: { color: "#22c55e", icon: CheckCircle, label: "Creó usuario", desc: (log) => `Creó el usuario "${log.new_data?.full_name || 'Desconocido'}"` },
    UPDATE_USER: { color: "#3b82f6", icon: ArrowRight, label: "Actualizó usuario", desc: (log) => `Actualizó el usuario "${log.new_data?.full_name || log.old_data?.full_name || 'Desconocido'}"` },
    DELETE_USER: { color: "#f59e0b", icon: XCircle, label: "Eliminó usuario", desc: (log) => `Eliminó el usuario "${log.old_data?.full_name || 'Desconocido'}"` },
    UPDATE_CONFIG: { color: "#8b5cf6", icon: ArrowRight, label: "Cambió configuración", desc: (log) => `Actualizó la configuración "${log.entity_id || ''}"` },
    CREATE_DEPENDENCY: { color: "#22c55e", icon: CheckCircle, label: "Creó dependencia", desc: (log) => `Creó la dependencia "${log.new_data?.name || 'Desconocida'}"` },
    UPDATE_DEPENDENCY: { color: "#3b82f6", icon: ArrowRight, label: "Actualizó dependencia", desc: (log) => `Actualizó la dependencia "${log.new_data?.name || log.old_data?.name || 'Desconocida'}"` },
    DELETE_DEPENDENCY: { color: "#ef4444", icon: XCircle, label: "Eliminó dependencia", desc: (log) => `Eliminó la dependencia "${log.old_data?.name || 'Desconocida'}"` },
    REASSIGN_APPOINTMENT: { color: "#f97316", icon: ArrowRight, label: "Reasignó cita", desc: (log) => `Reasignó una cita programada para el ${log.new_data?.scheduled_date || log.old_data?.scheduled_date || ''}` },
    CANCEL_APPOINTMENT: { color: "#ef4444", icon: XCircle, label: "Canceló cita", desc: (log) => `Canceló una cita del ${log.old_data?.scheduled_date || ''}` },
    CREATE_ROLE: { color: "#22c55e", icon: CheckCircle, label: "Creó rol", desc: (log) => `Creó el rol "${log.new_data?.name || 'Desconocido'}"` },
    UPDATE_ROLE: { color: "#3b82f6", icon: ArrowRight, label: "Actualizó rol", desc: (log) => `Actualizó el rol "${log.new_data?.name || log.old_data?.name || 'Desconocido'}"` },
    DELETE_ROLE: { color: "#ef4444", icon: XCircle, label: "Eliminó rol", desc: (log) => `Eliminó el rol "${log.old_data?.name || 'Desconocido'}"` },
    UPDATE_ROLE_PERMISSIONS: { color: "#8b5cf6", icon: ArrowRight, label: "Cambió permisos", desc: (log) => `Actualizó los permisos del rol "${log.old_data?.name || 'Desconocido'}"` },
};

const STATUS_LABELS = {
    pending: "Pendiente",
    confirmed: "Confirmada",
    completed: "Completada",
    cancelled: "Cancelada",
    no_show: "No asistió",
};

const RISK_LABELS = { low: "Bajo", medium: "Medio", high: "Alto", critical: "Crítico" };
const URGENCY_LABELS = { low: "Baja", normal: "Normal", high: "Alta", urgent: "Urgente" };

const FIELD_LABELS = {
    status: "Estado",
    notes: "Notas",
    reason: "Motivo",
    scheduled_date: "Fecha",
    scheduled_time: "Hora",
    risk_level: "Riesgo",
    urgency: "Urgencia",
    full_name: "Nombre",
    name: "Nombre",
    description: "Descripción",
    color: "Color",
    is_active: "Estado",
    attention_type: "Tipo de atención",
    temperature: "Temperatura",
    blood_pressure: "Presión arterial",
    heart_rate: "Frecuencia cardíaca",
    weight: "Peso",
    intervention_type: "Tipo de intervención",
    referral_source: "Fuente de referencia",
    referral_details: "Detalles de referencia",
};

function formatValue(field, value) {
    if (value === null || value === undefined) return "—";
    if (field === "status") return STATUS_LABELS[value] || value;
    if (field === "risk_level") return RISK_LABELS[value] || value;
    if (field === "urgency") return URGENCY_LABELS[value] || value;
    if (field === "is_active") return value ? "Activo" : "Inactivo";
    if (typeof value === "object") return JSON.stringify(value);
    return String(value);
}

function getChanges(oldData, newData) {
    if (!oldData || !newData) return [];
    const changes = [];
    const allKeys = new Set([...Object.keys(oldData), ...Object.keys(newData)]);
    const skipFields = ["id", "created_at", "updated_at", "user_agent", "professional", "profiles", "user_id", "professional_id", "dependency_id", "role_id"];

    for (const key of allKeys) {
        if (skipFields.includes(key)) continue;
        const oldVal = oldData[key];
        const newVal = newData[key];
        if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) {
            changes.push({
                field: key,
                label: FIELD_LABELS[key] || key,
                oldValue: oldVal,
                newValue: newVal,
            });
        }
    }
    return changes;
}

function ChangeDiff({ changes }) {
    const [expanded, setExpanded] = useState(false);
    if (changes.length === 0) return null;

    const visibleChanges = expanded ? changes : changes.slice(0, 3);
    const hasMore = changes.length > 3;

    return (
        <div style={{ marginTop: "0.5rem" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                {visibleChanges.map((change) => (
                    <div
                        key={change.field}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem",
                            fontSize: "0.8rem",
                            padding: "0.4rem 0.6rem",
                            background: "var(--neutral-50)",
                            borderRadius: "var(--radius-sm)",
                            border: "1px solid var(--border-light)",
                        }}
                    >
                        <span style={{ fontWeight: 600, color: "var(--text-primary)", minWidth: "90px", fontSize: "0.75rem" }}>
                            {change.label}
                        </span>
                        <span style={{ color: "var(--color-error)", textDecoration: "line-through", opacity: 0.7, fontSize: "0.75rem" }}>
                            {formatValue(change.field, change.oldValue)}
                        </span>
                        <ArrowRight size={12} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
                        <span style={{ color: "var(--color-success)", fontWeight: 500, fontSize: "0.75rem" }}>
                            {formatValue(change.field, change.newValue)}
                        </span>
                    </div>
                ))}
            </div>
            {hasMore && (
                <button
                    onClick={() => setExpanded(!expanded)}
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.25rem",
                        marginTop: "0.35rem",
                        padding: "0.25rem 0.5rem",
                        background: "none",
                        border: "none",
                        color: "var(--sena-green)",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        cursor: "pointer",
                    }}
                >
                    {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    {expanded ? "Ver menos" : `+${changes.length - 3} cambios más`}
                </button>
            )}
        </div>
    );
}

export function AuditLogViewer() {
    const { auditLogs, fetchAuditLogs, admins, fetchAdmins, loading } = useAdmin();
    const [filters, setFilters] = useState({ action: "", adminId: "", dateFrom: "", dateTo: "" });
    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => { fetchAdmins(); }, [fetchAdmins]);

    useEffect(() => {
        fetchAuditLogs({
            action: filters.action || undefined,
            userId: filters.adminId || undefined,
            dateFrom: filters.dateFrom || undefined,
            dateTo: filters.dateTo ? `${filters.dateTo}T23:59:59` : undefined,
        });
    }, [fetchAuditLogs, filters]);

    const handleFilterChange = (field, value) => setFilters((prev) => ({ ...prev, [field]: value }));
    const clearFilters = () => setFilters({ action: "", adminId: "", dateFrom: "", dateTo: "" });
    const hasActiveFilters = Object.values(filters).some((v) => v !== "");

    return (
        <div className="admin-section">
            <header className="section-header">
                <h2>Registro de Auditoría</h2>
                <div className="header-actions">
                    <button className="btn-secondary" onClick={() => setShowFilters(!showFilters)} style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                        <Filter size={16} /> Filtros
                    </button>
                </div>
            </header>

            {showFilters && (
                <div className="filters-bar" style={{ marginBottom: "1rem" }}>
                    <select value={filters.action} onChange={(e) => handleFilterChange("action", e.target.value)}>
                        <option value="">Todas las acciones</option>
                        <option value="CREATE_USER">Crear usuario</option>
                        <option value="UPDATE_USER">Actualizar usuario</option>
                        <option value="UPDATE_CONFIG">Actualizar configuración</option>
                        <option value="CREATE_DEPENDENCY">Crear dependencia</option>
                        <option value="UPDATE_DEPENDENCY">Actualizar dependencia</option>
                        <option value="DELETE_DEPENDENCY">Eliminar dependencia</option>
                        <option value="REASSIGN_APPOINTMENT">Reasignar cita</option>
                        <option value="CANCEL_APPOINTMENT">Cancelar cita</option>
                    </select>
                    <select value={filters.adminId} onChange={(e) => handleFilterChange("adminId", e.target.value)}>
                        <option value="">Todos los administradores</option>
                        {admins.map((a) => (
                            <option key={a.id} value={a.id}>{a.full_name} ({a.roles?.name})</option>
                        ))}
                    </select>
                    <input type="date" value={filters.dateFrom} onChange={(e) => handleFilterChange("dateFrom", e.target.value)} placeholder="Desde" />
                    <input type="date" value={filters.dateTo} onChange={(e) => handleFilterChange("dateTo", e.target.value)} placeholder="Hasta" />
                    {hasActiveFilters && (
                        <button className="btn-secondary" onClick={clearFilters} style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                            <X size={14} /> Limpiar
                        </button>
                    )}
                </div>
            )}

            <div className="audit-timeline">
                {loading ? (
                    <p style={{ textAlign: "center", color: "#9ca3af", padding: "2rem" }}>Cargando...</p>
                ) : auditLogs.length === 0 ? (
                    <p style={{ textAlign: "center", color: "#9ca3af", padding: "2rem" }}>No hay registros de auditoría</p>
                ) : (
                    auditLogs.map((log) => {
                        const config = ACTIONS_CONFIG[log.action] || { color: "#666", icon: ArrowRight, label: log.action, desc: () => log.action };
                        const Icon = config.icon;
                        const changes = getChanges(log.old_data, log.new_data);

                        return (
                            <div key={log.id} className="audit-item">
                                <div className="audit-dot" style={{ background: config.color }} />
                                <div className="audit-content">
                                    <div className="audit-header">
                                        <span style={{
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: "0.3rem",
                                            color: config.color,
                                            background: `${config.color}15`,
                                            padding: "0.2rem 0.6rem",
                                            borderRadius: "var(--radius-full)",
                                            fontSize: "0.75rem",
                                            fontWeight: 600,
                                        }}>
                                            <Icon size={13} />
                                            {config.label}
                                        </span>
                                        <span className="audit-time">
                                            <Clock size={14} />
                                            {new Date(log.created_at).toLocaleString()}
                                        </span>
                                    </div>

                                    <div style={{ marginTop: "0.35rem" }}>
                                        <p style={{ display: "flex", alignItems: "center", gap: "0.35rem", margin: 0, fontSize: "0.85rem" }}>
                                            <User size={14} style={{ color: "var(--text-muted)" }} />
                                            <strong>{log.admin?.full_name || 'Sistema'}</strong>
                                        </p>
                                        <p style={{ margin: "0.25rem 0 0", fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                                            {config.desc(log)}
                                        </p>
                                    </div>

                                    {changes.length > 0 && <ChangeDiff changes={changes} />}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
