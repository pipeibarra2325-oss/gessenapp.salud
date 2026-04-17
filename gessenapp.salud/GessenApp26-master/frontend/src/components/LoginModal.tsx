import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { User, Lock, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  onSwitchToRegister?: () => void;
  onSwitchToForgotPassword?: () => void;
  onLoginSuccess?: (userData: any) => void;
}

export function LoginModal({
  open,
  onClose,
  onSwitchToRegister,
  onSwitchToForgotPassword,
  onLoginSuccess,
}: LoginModalProps) {
  const navigate = useNavigate(); // ✅ IMPORTANTE

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Credenciales incorrectas");
      }

      if (data.success) {
        // 🔥 CORREGIDO: Verificación fuerte del token
        if (!data.token) {
          console.error("❌ El backend NO devolvió el campo 'token'");
          toast.error(
            "Error del servidor: no se recibió token de autenticación",
          );
          setError("Error al procesar el login");
          return;
        }

        // Guardar token
        sessionStorage.setItem("token", data.token);
        console.log(
          "✅ TOKEN GUARDADO correctamente (longitud:",
          data.token.length,
          ")",
        );

        // Guardar usuario
        if (data.usuario) {
          sessionStorage.setItem("user", JSON.stringify(data.usuario));
          console.log("✅ USUARIO GUARDADO:", data.usuario);
        } else {
          console.warn("⚠️ No se recibió 'usuario' en la respuesta");
        }

        // Actualizar estado global
        if (onLoginSuccess) {
          onLoginSuccess(data.usuario);
        }

        toast.success("¡Bienvenido de nuevo!");
        onClose();

        // ✅ REDIRECCIÓN
        setTimeout(() => {
          const rol = Number(data.usuario?.id_rol || data.usuario?.rol || 2);
          console.log("🔄 Redirigiendo con rol:", rol);

          if (rol === 1) {
            navigate("/admin");
          } else {
            navigate("/");
          }
        }, 100);

        return;
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Error al iniciar sesión");
      toast.error(err.message || "Credenciales incorrectas");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Iniciar Sesión</DialogTitle>
          <DialogDescription>
            Ingresa tus credenciales para acceder a tu cuenta
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="email">Correo</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4" />
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Contraseña</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4" />
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10"
                required
              />
            </div>
          </div>

          {error && (
            <p className="text-red-500 flex items-center gap-1">
              <AlertCircle className="w-4 h-4" /> {error}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Cargando..." : "Iniciar Sesión"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
