import { useState, useEffect } from 'react';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { AlertTriangle, Info, AlertCircle, XCircle, RefreshCw } from 'lucide-react';
import api from '../../services/api';

interface LogEntry {
    id: number;
    timestamp: string;
    nivel: string;
    tipo_evento: string;
    descripcion: string;
    usuario_nombre: string | null;
    centro_nombre: string | null;
    ip_origen: string | null;
}

interface LogsResponse {
    total: number;
    pagina: number;
    por_pagina: number;
    datos: LogEntry[];
}

export default function LogsPage() {
    const [data, setData] = useState<LogsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [pagina, setPagina] = useState(1);
    const [filtroNivel, setFiltroNivel] = useState('');
    const [filtroTipo, setFiltroTipo] = useState('');

    useEffect(() => {
        fetchLogs();
    }, [pagina, filtroNivel, filtroTipo]);

    const fetchLogs = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams({ pagina: pagina.toString(), por_pagina: '30' });
            if (filtroNivel) params.append('nivel', filtroNivel);
            if (filtroTipo) params.append('tipo_evento', filtroTipo);

            const response = await api.get(`/api/logs/auditoria?${params}`);
            setData(response.data);
        } catch (error) {
            console.error('Error fetching logs:', error);
        } finally {
            setLoading(false);
        }
    };

    const getNivelIcon = (nivel: string) => {
        switch (nivel) {
            case 'CRITICAL': return <XCircle className="w-4 h-4 text-red-600" />;
            case 'ERROR': return <AlertCircle className="w-4 h-4 text-red-500" />;
            case 'WARNING': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
            default: return <Info className="w-4 h-4 text-blue-500" />;
        }
    };

    const getNivelBadge = (nivel: string) => {
        const colors: Record<string, string> = {
            'CRITICAL': 'bg-red-100 text-red-800',
            'ERROR': 'bg-red-50 text-red-700',
            'WARNING': 'bg-yellow-100 text-yellow-800',
            'INFO': 'bg-blue-100 text-blue-800'
        };
        return colors[nivel] || 'bg-gray-100 text-gray-800';
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleString('es-PE', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Logs de Auditoría</h1>
                <Button onClick={fetchLogs} variant="outline">
                    <RefreshCw className="w-4 h-4 mr-2" /> Actualizar
                </Button>
            </div>

            {/* Filters */}
            <Card className="mb-4">
                <CardContent className="pt-4">
                    <div className="flex gap-4 items-end">
                        <div>
                            <label className="block text-sm font-medium mb-1">Nivel</label>
                            <select
                                className="px-3 py-2 border rounded-md"
                                value={filtroNivel}
                                onChange={(e) => { setFiltroNivel(e.target.value); setPagina(1); }}
                            >
                                <option value="">Todos</option>
                                <option value="CRITICAL">Critical</option>
                                <option value="ERROR">Error</option>
                                <option value="WARNING">Warning</option>
                                <option value="INFO">Info</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Tipo de Evento</label>
                            <select
                                className="px-3 py-2 border rounded-md"
                                value={filtroTipo}
                                onChange={(e) => { setFiltroTipo(e.target.value); setPagina(1); }}
                            >
                                <option value="">Todos</option>
                                <option value="LOGIN_SUCCESS">Login Exitoso</option>
                                <option value="LOGIN_FAILED">Login Fallido</option>
                                <option value="VERIFICACION_ACCEPT">Verificación Aceptada</option>
                                <option value="VERIFICACION_REJECT">Verificación Rechazada</option>
                                <option value="PAD_ATTACK">Ataque PAD</option>
                                <option value="ERROR_SISTEMA">Error Sistema</option>
                            </select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Logs Timeline */}
            <Card>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="p-8 text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                        </div>
                    ) : data && data.datos.length > 0 ? (
                        <div className="divide-y">
                            {data.datos.map((log) => (
                                <div key={log.id} className="p-4 hover:bg-gray-50 flex items-start gap-4">
                                    <div className="flex-shrink-0 mt-1">
                                        {getNivelIcon(log.nivel)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${getNivelBadge(log.nivel)}`}>
                                                {log.nivel}
                                            </span>
                                            <span className="text-xs text-gray-500">{log.tipo_evento}</span>
                                        </div>
                                        <p className="text-sm text-gray-900">{log.descripcion}</p>
                                        <div className="flex gap-4 mt-1 text-xs text-gray-500">
                                            <span>{formatDate(log.timestamp)}</span>
                                            {log.usuario_nombre && <span>👤 {log.usuario_nombre}</span>}
                                            {log.centro_nombre && <span>📍 {log.centro_nombre}</span>}
                                            {log.ip_origen && <span>🌐 {log.ip_origen}</span>}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-8 text-center text-gray-500">No hay logs</div>
                    )}
                </CardContent>
            </Card>

            {/* Pagination */}
            {data && data.total > 30 && (
                <div className="flex justify-center gap-2 mt-4">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPagina(p => Math.max(1, p - 1))}
                        disabled={pagina === 1}
                    >
                        Anterior
                    </Button>
                    <span className="px-4 py-2 text-sm">Página {pagina}</span>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPagina(p => p + 1)}
                        disabled={data.datos.length < 30}
                    >
                        Siguiente
                    </Button>
                </div>
            )}
        </div>
    );
}
