import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Users, UserCheck, CalendarDays, Building2, UserCog, LogOut, FileText, Activity } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from '../ui/button';

export function Sidebar() {
    const { user, logout } = useAuth();

    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', to: '/', roles: ['ADMIN', 'SUPERVISOR'] },
        { icon: UserCheck, label: 'Verificar', to: '/verificar', roles: ['ADMIN', 'SUPERVISOR', 'OPERADOR'] },
        { icon: Users, label: 'Enrolar', to: '/personas', roles: ['ADMIN', 'SUPERVISOR', 'OPERADOR'] },
        { icon: CalendarDays, label: 'Historial', to: '/historial', roles: ['ADMIN', 'SUPERVISOR', 'OPERADOR'] },
        { icon: Building2, label: 'Centros', to: '/centros', roles: ['ADMIN'] },
        { icon: UserCog, label: 'Usuarios', to: '/usuarios', roles: ['ADMIN'] },
        { icon: FileText, label: 'Logs', to: '/logs', roles: ['ADMIN'] },
        { icon: Activity, label: 'Benchmark', to: '/benchmark', roles: ['ADMIN', 'SUPERVISOR'] },
    ];

    const filteredItems = navItems.filter(item => item.roles.includes(user?.rol || ''));

    return (
        <div className="hidden md:flex flex-col w-64 border-r bg-card h-screen sticky top-0">
            <div className="p-6 border-b">
                <h2 className="text-xl font-bold text-primary flex items-center gap-2">
                    <UserCheck className="h-6 w-6" />
                    FaceVerify
                </h2>
                <div className="mt-2 text-xs text-muted-foreground">
                    Hola, <span className="font-medium text-foreground">{user?.username}</span>
                </div>
            </div>

            <nav className="flex-1 p-4 space-y-1">
                {filteredItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) => cn(
                            "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                            isActive
                                ? "bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                        )}
                    >
                        <item.icon className="h-4 w-4" />
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t">
                <Button variant="ghost" className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50" onClick={logout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Cerrar Sesión
                </Button>
            </div>
        </div>
    );
}
