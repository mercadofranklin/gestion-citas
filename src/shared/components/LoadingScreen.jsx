import { Loader2 } from "lucide-react";

export function LoadingScreen() {
  return (
    <div className="loading-screen">
      <Loader2 size={32} className="spin" />
      <p>Cargando...</p>
    </div>
  );
}
