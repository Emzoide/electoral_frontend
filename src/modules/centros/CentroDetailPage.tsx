import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowLeft, Users, CheckCircle, Clock, AlertTriangle, Activity } from 'lucide-react';
import api from '../../services/api';

interface CentroStats {
    centro_id: number;
    nombre: string;
    direccion: string;
    estado: string;
    votantes: {
        total_padron: number;
        verificados_hoy: number;
        porcentaje_participacion: number;
        pendientes: number;
    };
    rendimiento: {
        verificaciones_totales: number;
        verificaciones_hoy: number;
        aceptadas_hoy: number;
        rechazadas_hoy: number;
        tasa_aceptacion: number;
        ataques_pad_detectados: number;
        tiempo_promedio_ms: number;
        verificaciones_por_hora: number[];
    };
    operadores: {
        total_asignados: number;
        ranking: Array<{
            id: number;
            nombre: string;
            verificaciones: number;
            precision: number;
        }>;
    };
}

export default function CentroDetailPage() {
    const { centroId } = useParams<{ centroId: string }>();
    const navigate = useNavigate();
    const [stats, setStats] = useState<CentroStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (centroId) {
            fetchCentroStats();
        }
    }, [centroId]);

    const fetchCentroStats = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await api.get(`/api/estadisticas/centro/${centroId}`);
            setStats(response.data);
        } catch (err: any) {
            setError('Error al cargar estadísticas del centro');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Transform hourly data for chart
    const hourlyData = stats?.rendimiento.verificaciones_por_hora.map((count, hour) => ({
        hora: `${hour}:00`,
        verificaciones: count
    })) || [];

    if (loading) {
        return (
            <div className="p-6">
                <div className="animate-pulse">
                    <div className="h-8 bg-gray-200 rounded w-64 mb-6"></div>
                    <div className="grid grid-cols-4 gap-4 mb-6">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="h-32 bg-gray-200 rounded"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (error || !stats) {
        return (
            <div className="p-6">
                <Button variant="ghost" onClick={() => navigate('/centros')} className="mb-4">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Volver
                </Button>
                <Card className="border-red-200 bg-red-50">
                    <CardContent className="pt-6">
                        <p className="text-red-600">{error || 'Centro no encontrado'}</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <Button variant="ghost" onClick={() => navigate('/centros')}>
                    <ArrowLeft className="w-4 h-4" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold">{stats.nombre}</h1>
                    <p className="text-gray-500">{stats.direccion}</p>
                </div>
                <span className={`ml-auto px-3 py-1 rounded-full text-sm font-medium ${stats.estado === 'ACTIVO' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                    {stats.estado}
                </span>
            </div>

            {/* Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Verificaciones Hoy</CardTitle>
                        <Activity className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.rendimiento.verificaciones_hoy}</div>
                        <p className="text-xs text-muted-foreground">
                            {stats.rendimiento.verificaciones_totales} totales
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Tasa Aceptación</CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{stats.rendimiento.tasa_aceptacion}%</div>
                        <p className="text-xs text-muted-foreground">
                            {stats.rendimiento.aceptadas_hoy} aprobadas / {stats.rendimiento.rechazadas_hoy} rechazadas
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Ataques Detectados</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">{stats.rendimiento.ataques_pad_detectados}</div>
                        <p className="text-xs text-muted-foreground">Intentos de suplantación</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Tiempo Promedio</CardTitle>
                        <Clock className="h-4 w-4 text-purple-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.rendimiento.tiempo_promedio_ms}ms</div>
                        <p className="text-xs text-muted-foreground">Por verificación</p>
                    </CardContent>
                </Card>
            </div>

            {/* Participation & Hourly Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Participación Electoral</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-gray-600">Padrón Total</span>
                                <span className="font-bold">{stats.votantes.total_padron}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-600">Verificados Hoy</span>
                                <span className="font-bold text-green-600">{stats.votantes.verificados_hoy}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-600">Pendientes</span>
                                <span className="font-bold text-yellow-600">{stats.votantes.pendientes}</span>
                            </div>
                            <div className="pt-4">
                                <div className="flex justify-between text-sm mb-1">
                                    <span>Progreso</span>
                                    <span>{stats.votantes.porcentaje_participacion}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-3">
                                    <div
                                        className="bg-blue-600 h-3 rounded-full transition-all"
                                        style={{ width: `${stats.votantes.porcentaje_participacion}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Verificaciones por Hora</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={200}>
                            <BarChart data={hourlyData.filter(d => d.verificaciones > 0)}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="hora" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="verificaciones" fill="#3b82f6" />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            {/* Operators Ranking */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        Ranking de Operadores ({stats.operadores.total_asignados} asignados)
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {stats.operadores.ranking.length > 0 ? (
                        <div className="space-y-3">
                            {stats.operadores.ranking.map((op, index) => (
                                <div key={op.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${index === 0 ? 'bg-yellow-500' :
                                        index === 1 ? 'bg-gray-400' :
                                            index === 2 ? 'bg-amber-600' : 'bg-gray-300'
                                        }`}>
                                        {index + 1}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-medium">{op.nombre}</p>
                                        <p className="text-sm text-gray-500">{op.verificaciones} verificaciones</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-green-600">{op.precision}%</p>
                                        <p className="text-xs text-gray-500">precisión</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-500 text-center py-4">No hay actividad de operadores hoy</p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
