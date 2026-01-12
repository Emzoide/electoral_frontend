import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Users, UserCheck, Menu, LogOut, X, Building2, UserCog, CalendarDays } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from '../ui/button';

export function Navbar() {
    const { user, logout } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const navItems = [
        { icon: LayoutDashboard, label: 'Inicio', to: '/', roles: ['ADMIN', 'SUPERVISOR'] },
        { icon: UserCheck, label: 'Verificar', to: '/verificar', roles: ['ADMIN', 'SUPERVISOR', 'OPERADOR'] },
        { icon: Users, label: 'Enrolar', to: '/personas', roles: ['ADMIN', 'SUPERVISOR', 'OPERADOR'] },
    ];

    const menuItems = [
        { icon: CalendarDays, label: 'Historial', to: '/historial', roles: ['ADMIN', 'SUPERVISOR', 'OPERADOR'] },
        { icon: Building2, label: 'Centros', to: '/centros', roles: ['ADMIN'] },
        { icon: UserCog, label: 'Usuarios', to: '/usuarios', roles: ['ADMIN'] },
    ];

    const filterItems = (items: typeof navItems) => items.filter(item => item.roles.includes(user?.rol || ''));

    const visibleNavItems = filterItems(navItems);
    const visibleMenuItems = filterItems(menuItems);

    return (
        <>
            <div className="md:hidden fixed bottom-0 left-0 right-0 border-t bg-background h-16 flex items-center justify-around px-4 z-50">
                {visibleNavItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setIsMenuOpen(false)}
                        className={({ isActive }) => cn(
                            "flex flex-col items-center justify-center p-2 rounded-lg text-[10px] font-medium transition-colors w-16",
                            isActive
                                ? "text-primary bg-primary/10"
                                : "text-muted-foreground"
                        )}
                    >
                        <item.icon className="h-5 w-5 mb-1" />
                        {item.label}
                    </NavLink>
                ))}

                <button
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className={cn(
                        "flex flex-col items-center justify-center p-2 rounded-lg text-[10px] font-medium transition-colors w-16",
                        isMenuOpen ? "text-primary bg-primary/10" : "text-muted-foreground"
                    )}
                >
                    {isMenuOpen ? <X className="h-5 w-5 mb-1" /> : <Menu className="h-5 w-5 mb-1" />}
                    Menú
                </button>
            </div>

            {/* Mobile Menu Overlay */}
            {isMenuOpen && (
                <div className="md:hidden fixed inset-0 z-40 bg-background/95 backdrop-blur-sm pt-4 pb-20 px-6 animate-in slide-in-from-bottom-10 fade-in duration-200">
                    <div className="flex flex-col h-full">
                        <div className="flex items-center justify-between mb-8 mt-2">
                            <div className="font-bold text-lg">Menu</div>
                            <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(false)}>
                                <X className="h-5 w-5" />
                            </Button>
                        </div>

                        <div className="space-y-2">
                            {visibleMenuItems.map((item) => (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    onClick={() => setIsMenuOpen(false)}
                                    className={({ isActive }) => cn(
                                        "flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-colors border",
                                        isActive
                                            ? "bg-primary/10 border-primary/20 text-primary"
                                            : "bg-card border-border hover:bg-accent hover:text-accent-foreground"
                                    )}
                                >
                                    <item.icon className="h-5 w-5" />
                                    {item.label}
                                </NavLink>
                            ))}
                        </div>

                        <div className="mt-auto mb-4 bg-card rounded-lg p-4 border border-border shadow-sm">
                            <div className="text-sm font-medium mb-1">{user?.username}</div>
                            <div className="text-xs text-muted-foreground mb-4 capitalize">{user?.rol?.toLowerCase()}</div>

                            <Button
                                variant="destructive"
                                className="w-full justify-start"
                                onClick={() => {
                                    setIsMenuOpen(false);
                                    logout();
                                }}
                            >
                                <LogOut className="mr-2 h-4 w-4" />
                                Cerrar Sesión
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
