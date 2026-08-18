import { Component } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("ErrorBoundary caught:", error, errorInfo);
    }

    handleRetry = () => {
        this.setState({ hasError: false, error: null });
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: "100vh",
                    padding: "2rem",
                    fontFamily: "system-ui, sans-serif",
                    textAlign: "center",
                }}>
                    <AlertTriangle size={48} color="#ef4444" />
                    <h2 style={{ marginTop: "1rem", color: "#1f2937" }}>
                        Algo salió mal
                    </h2>
                    <p style={{ color: "#6b7280", maxWidth: 400, marginTop: "0.5rem" }}>
                        Se produjo un error inesperado. Por favor, intenta de nuevo.
                    </p>
                    {this.state.error && (
                        <pre style={{
                            marginTop: "1rem",
                            padding: "1rem",
                            background: "#f3f4f6",
                            borderRadius: "0.5rem",
                            fontSize: "0.75rem",
                            color: "#ef4444",
                            maxWidth: "100%",
                            overflow: "auto",
                        }}>
                            {this.state.error.message}
                        </pre>
                    )}
                    <button
                        onClick={this.handleRetry}
                        style={{
                            marginTop: "1.5rem",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem",
                            padding: "0.75rem 1.5rem",
                            background: "#3b82f6",
                            color: "#fff",
                            border: "none",
                            borderRadius: "0.5rem",
                            cursor: "pointer",
                            fontSize: "0.9rem",
                        }}
                    >
                        <RefreshCw size={16} />
                        Reintentar
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}
