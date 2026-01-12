import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, CheckCircle, Activity, Building2, Vote } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

interface DashboardMetrics {
    nombre_centro?: string;
    fecha_datos?: string;
    total_verificaciones: number;
    tasa_aceptacion: number;
    usuarios_activos: number;
    centros_activos?: number;
    participacion: {
        total_padron: number;
        total_votos: number;
        porcentaje: number;
        pendientes: number;
    };
    verificaciones_por_hora: { hora: string; cantidad: number }[];
    distribucion_decisiones: { decision: string; cantidad: number }[];
    ranking_operadores?: {
        id: number;
        nombre: string;
        verificaciones: number;
        tasa_aceptacion: number;
    }[];
}

export default function DashboardPage() {
    const { user } = useAuth();
    const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchMetrics();
    }, []);

    const fetchMetrics = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await api.get('/api/admin/dashboard/metrics');
            setMetrics(response.data);
        } catch (err: any) {
            console.error("Error fetching metrics:", err);
            // Fallback for demo
            setMetrics({
                total_verificaciones: 0,
                tasa_aceptacion: 0.0,
                usuarios_activos: 0,
                participacion: {
                    total_padron: 0,
                    total_votos: 0,
                    porcentaje: 0,
                    pendientes: 0
                },
                verificaciones_por_hora: [],
                distribucion_decisiones: []
            });
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="p-6">
                <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    {[1, 2, 3, 4].map((i) => (
                        <Card key={i} className="animate-pulse">
                            <CardContent className="h-24 bg-gray-100 rounded"></CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6">
                <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
                <Card className="border-red-200 bg-red-50">
                    <CardContent className="pt-6">
                        <p className="text-red-600">{error}</p>
                        <button
                            onClick={fetchMetrics}
                            className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                        >
                            Reintentar
                        </button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (!metrics) return null;

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold">
                        {metrics.nombre_centro ? metrics.nombre_centro : (user?.rol === 'SUPERVISOR' ? 'Mi Centro' : 'Dashboard Global')}
                    </h1>
                    <p className="text-muted-foreground">
                        {metrics.fecha_datos
                            ? `Datos del ${metrics.fecha_datos}`
                            : 'Monitoreo en tiempo real de la jornada electoral'}
                    </p>
                </div>
                <button
                    onClick={fetchMetrics}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm flex items-center gap-2"
                >
                    <Activity className="h-4 w-4" />
                    Actualizar
                </button>
            </div>

            {/* Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Verificaciones</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{metrics.total_verificaciones}</div>
                        <p className="text-xs text-muted-foreground">Procesadas hoy</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Tasa de Aceptación</CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{metrics.tasa_aceptacion.toFixed(1)}%</div>
                        <p className="text-xs text-muted-foreground">
                            {metrics.distribucion_decisiones.find(d => d.decision === 'ACCEPT')?.cantidad || 0} aprobadas
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Participación</CardTitle>
                        <Vote className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{metrics.participacion.porcentaje}%</div>
                        <p className="text-xs text-muted-foreground">
                            {metrics.participacion.total_votos} de {metrics.participacion.total_padron} electores
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            {metrics.centros_activos !== undefined ? 'Centros Activos' : 'Usuarios Activos'}
                        </CardTitle>
                        {metrics.centros_activos !== undefined ? (
                            <Building2 className="h-4 w-4 text-purple-600" />
                        ) : (
                            <Users className="h-4 w-4 text-purple-600" />
                        )}
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {metrics.centros_activos !== undefined ? metrics.centros_activos : metrics.usuarios_activos}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {metrics.centros_activos !== undefined ? 'Reportando datos' : 'Operadores conectados'}
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Chart - Hourly Activity */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Actividad por Hora</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px] w-full">
                            {metrics.verificaciones_por_hora.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={metrics.verificaciones_por_hora}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="hora" />
                                        <YAxis />
                                        <Tooltip
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                            cursor={{ fill: '#f3f4f6' }}
                                        />
                                        <Bar dataKey="cantidad" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-gray-400">
                                    No hay actividad registrada aún
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Secondary Chart - Decisions Distribution */}
                <Card>
                    <CardHeader>
                        <CardTitle>Resultados de Verificación</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px] w-full">
                            {metrics.distribucion_decisiones.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={metrics.distribucion_decisiones}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={90}
                                            paddingAngle={5}
                                            dataKey="cantidad"
                                        >
                                            {metrics.distribucion_decisiones.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.decision === 'ACCEPT' ? '#10b981' : '#ef4444'} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-gray-400">
                                    Sin datos
                                </div>
                            )}
                            <div className="flex justify-center gap-6 mt-4">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                    <span className="text-sm text-gray-600">Aprobados</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                    <span className="text-sm text-gray-600">Rechazados</span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Operator Ranking (Visible for Admin/Supervisor) */}
            {metrics.ranking_operadores && metrics.ranking_operadores.length > 0 && (
                <div className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Rendimiento de Operadores (Top 5)</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="text-left py-3 px-4 font-medium text-gray-500">Ranking</th>
                                            <th className="text-left py-3 px-4 font-medium text-gray-500">Operador</th>
                                            <th className="text-right py-3 px-4 font-medium text-gray-500">Verificaciones</th>
                                            <th className="text-right py-3 px-4 font-medium text-gray-500">Precisión</th>
                                            <th className="text-right py-3 px-4 font-medium text-gray-500">Efectividad</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {metrics.ranking_operadores.map((op, idx) => (
                                            <tr key={op.id} className="border-b hover:bg-gray-50">
                                                <td className="py-3 px-4">
                                                    <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${idx === 0 ? 'bg-yellow-100 text-yellow-700' :
                                                        idx === 1 ? 'bg-gray-100 text-gray-700' :
                                                            idx === 2 ? 'bg-orange-100 text-orange-700' : 'text-gray-500'
                                                        }`}>
                                                        {idx + 1}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 font-medium">{op.nombre}</td>
                                                <td className="py-3 px-4 text-right">{op.verificaciones}</td>
                                                <td className="py-3 px-4 text-right font-mono">{op.tasa_aceptacion}%</td>
                                                <td className="py-3 px-4 text-right">
                                                    <div className="w-24 ml-auto h-2 bg-gray-200 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-blue-500"
                                                            style={{ width: `${op.tasa_aceptacion}%` }}
                                                        />
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}
