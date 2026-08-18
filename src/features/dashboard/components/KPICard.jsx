export function KPICard ({ title, value, subtitle, trend, icon }) {
  return (
    <div className="kpi-card">
      {icon && (
        <div className="kpi-icon" style={{ width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 'var(--space-sm)' }}>
          {icon}
        </div>
      )}
      <div className="kpi-content">
        <h3 className="kpi-title">{title}</h3>
        <div className="kpi-value" style={{ fontWeight: 700 }}>
          {value}
        </div>
        {subtitle && <p className="kpi-subtitle">{subtitle}</p>}
        {trend && (
          <span className={`kpi-trend ${trend >= 0 ? 'positive' : 'negative'}`}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
    </div>
  );
}