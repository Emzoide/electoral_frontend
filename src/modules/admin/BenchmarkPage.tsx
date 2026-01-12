import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Clock, Target, Shield, TrendingUp } from 'lucide-react';
import api from '../../services/api';

interface BenchmarkData {
    modelo: string;
    version: string;
    descripcion: string;
    metricas_globales: {
        total_verificaciones: number;
        aceptadas: number;
        rechazadas: number;
        precision: number;
        recall: number;
        f1_score: number;
        accuracy: number;
        FAR: number;
        FRR: number;
    };
    tiempos_ms: {
        promedio: number;
        minimo: number;
        maximo: number;
        deteccion_rostro_estimado: number;
        extraccion_embedding_estimado: number;
        comparacion_estimado: number;
        pad_analisis_estimado: number;
    };
    pad_stats: {
        ataques_detectados: number;
        porcentaje_rechazos_pad: number;
    };
    similitud: {
        promedio_aceptados: number;
        umbral_actual: number;
    };
    comparativa_teorica: {
        [key: string]: { precision: number; modelo: string };
    };
}

export default function BenchmarkPage() {
    const [data, setData] = useState<BenchmarkData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBenchmark();
    }, []);

    const fetchBenchmark = async () => {
        try {
            const response = await api.get('/api/benchmark/modelo');
            setData(response.data);
        } catch (error) {
            console.error('Error fetching benchmark:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="p-6">
                <h1 className="text-2xl font-bold mb-6">Benchmark del Modelo</h1>
                <div className="animate-pulse grid grid-cols-3 gap-4">
                    {[1, 2, 3].map(i => <div key={i} className="h-32 bg-gray-200 rounded"></div>)}
                </div>
            </div>
        );
    }

    if (!data) {
        return <div className="p-6">Error al cargar datos</div>;
    }

    const timeBreakdown = [
        { name: 'Detección Rostro', value: data.tiempos_ms.deteccion_rostro_estimado },
        { name: 'Embedding', value: data.tiempos_ms.extraccion_embedding_estimado },
        { name: 'Comparación', value: data.tiempos_ms.comparacion_estimado },
        { name: 'PAD', value: data.tiempos_ms.pad_analisis_estimado }
    ];

    const comparativaData = Object.entries(data.comparativa_teorica).map(([key, val]) => ({
        modelo: key.charAt(0).toUpperCase() + key.slice(1),
        precision: val.precision
    }));

    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold">Benchmark del Modelo ML</h1>
                    <p className="text-gray-500">{data.modelo} - {data.descripcion}</p>
                </div>
                <Button onClick={fetchBenchmark}>Actualizar</Button>
            </div>

            {/* Main Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-blue-100">Precisión</CardTitle>
                        <Target className="h-4 w-4 text-blue-200" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{data.metricas_globales.precision}%</div>
                        <p className="text-xs text-blue-200">True Positives / Total</p>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-green-100">F1-Score</CardTitle>
                        <TrendingUp className="h-4 w-4 text-green-200" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{data.metricas_globales.f1_score}%</div>
                        <p className="text-xs text-green-200">Balance precisión/recall</p>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-purple-100">Tiempo Promedio</CardTitle>
                        <Clock className="h-4 w-4 text-purple-200" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{data.tiempos_ms.promedio}ms</div>
                        <p className="text-xs text-purple-200">End-to-end</p>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-red-100">PAD Detectados</CardTitle>
                        <Shield className="h-4 w-4 text-red-200" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{data.pad_stats.ataques_detectados}</div>
                        <p className="text-xs text-red-200">Ataques bloqueados</p>
                    </CardContent>
                </Card>
            </div>

            {/* Detailed Metrics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Métricas de Rendimiento</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-sm text-gray-500">Total Verificaciones</p>
                                    <p className="text-2xl font-bold">{data.metricas_globales.total_verificaciones.toLocaleString()}</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-sm text-gray-500">Accuracy</p>
                                    <p className="text-2xl font-bold">{data.metricas_globales.accuracy}%</p>
                                </div>
                            </div>

                            <div className="border-t pt-4">
                                <h4 className="font-medium mb-3">Tasas de Error</h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-3 bg-red-50 rounded-lg">
                                        <p className="text-sm text-red-600">FAR (False Accept Rate)</p>
                                        <p className="text-xl font-bold text-red-700">{data.metricas_globales.FAR}%</p>
                                    </div>
                                    <div className="p-3 bg-yellow-50 rounded-lg">
                                        <p className="text-sm text-yellow-600">FRR (False Reject Rate)</p>
                                        <p className="text-xl font-bold text-yellow-700">{data.metricas_globales.FRR}%</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Desglose de Tiempo</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={200}>
                            <PieChart>
                                <Pie
                                    data={timeBreakdown}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                    label={({ name, value }) => `${name}: ${value}ms`}
                                >
                                    {timeBreakdown.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="mt-4 text-center text-sm text-gray-500">
                            Total estimado: {timeBreakdown.reduce((a, b) => a + b.value, 0)}ms
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Model Comparison */}
            <Card>
                <CardHeader>
                    <CardTitle>Comparativa con Otros Modelos (Teórica)</CardTitle>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={comparativaData} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" domain={[99, 100]} />
                            <YAxis type="category" dataKey="modelo" width={100} />
                            <Tooltip />
                            <Bar dataKey="precision" fill="#3b82f6" name="Precisión (%)" />
                        </BarChart>
                    </ResponsiveContainer>
                    <p className="text-xs text-gray-500 mt-4 text-center">
                        * Datos basados en benchmarks públicos (LFW, CFP-FP) para comparación académica
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
