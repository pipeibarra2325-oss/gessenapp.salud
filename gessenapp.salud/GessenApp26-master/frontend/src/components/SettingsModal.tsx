import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Settings, Mail, Lock, Bell, LogOut, Save, ShieldCheck } from 'lucide-react';
import { toast } from "sonner@2.0.3";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  user: any;
  onUpdateUser: (userData: any) => void;
  onLogout: () => void;
}

export function SettingsModal({ open, onClose, user, onUpdateUser, onLogout }: SettingsModalProps) {
  const [formData, setFormData] = useState({
    email: user?.email || '',
    newPassword: '',
    confirmPassword: ''
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      onUpdateUser({ ...user, email: formData.email });
      setIsLoading(false);
      toast.success("Configuración actualizada");
      onClose();
    }, 1000);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md rounded-3xl" aria-describedby="settings-description">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-black">
            <Settings className="w-5 h-5 text-gray-700" />
            Configuración de Cuenta
          </DialogTitle>
          <DialogDescription id="settings-description">
            Gestiona la seguridad y preferencias de tu cuenta.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleUpdate} className="space-y-6 py-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Correo Electrónico</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input 
                  type="email" 
                  value={formData.email} 
                  onChange={e => setFormData({...formData, email: e.target.value})} 
                  className="pl-10 rounded-xl"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-gray-100">
              <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Seguridad</Label>
              <div className="space-y-3 mt-2">
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input 
                    type="password" 
                    placeholder="Nueva contraseña" 
                    className="pl-10 rounded-xl"
                  />
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input 
                    type="password" 
                    placeholder="Confirmar contraseña" 
                    className="pl-10 rounded-xl"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-100">
              <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Preferencias</Label>
              <div className="flex items-center justify-between mt-2 p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-700">Notificaciones</span>
                </div>
                <div className="w-10 h-5 bg-green-500 rounded-full relative">
                  <div className="w-4 h-4 bg-white rounded-full absolute right-0.5 top-0.5" />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4">
            <Button type="submit" className="w-full bg-green-600 hover:bg-green-700 rounded-xl text-white font-bold h-11" disabled={isLoading}>
              <Save className="w-4 h-4 mr-2" />
              {isLoading ? 'Guardando cambios...' : 'Guardar Cambios'}
            </Button>
            
            <Button 
              type="button" 
              variant="outline" 
              className="w-full border-red-200 text-red-600 hover:bg-red-50 rounded-xl font-bold h-11"
              onClick={() => {
                onLogout();
                onClose();
              }}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Cerrar Sesión
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}