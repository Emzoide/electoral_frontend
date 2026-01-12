import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Search, Filter, Download, ChevronLeft, ChevronRight, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import api from '../../services/api';

interface Verificacion {
    id: number;
    timestamp: string;
    dni: string;
    decision: string;
    similarity: number;
    pad_result: string;
    pad_score: number | null;
    tiempo_procesamiento_ms: number | null;
    motivo_rechazo: string | null;
    pad_detalles: Record<string, any> | null;
    operador_nombre: string | null;
    centro_nombre: string | null;
}

interface HistorialResponse {
    total: number;
    pagina: number;
    por_pagina: number;
    total_paginas: number;
    datos: Verificacion[];
}

export default function HistorialPage() {
    const [data, setData] = useState<HistorialResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [pagina, setPagina] = useState(1);
    const [porPagina] = useState(20);

    // Filters
    const [filtros, setFiltros] = useState({
        dni: '',
        decision: '',
        centro_id: '',
        fecha_desde: '',
        fecha_hasta: ''
    });
    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        fetchHistorial();
    }, [pagina]);

    const fetchHistorial = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams({
                pagina: pagina.toString(),
                por_pagina: porPagina.toString()
            });

            if (filtros.dni) params.append('dni', filtros.dni);
            if (filtros.decision) params.append('decision', filtros.decision);
            if (filtros.centro_id) params.append('centro_id', filtros.centro_id);
            if (filtros.fecha_desde) params.append('fecha_desde', filtros.fecha_desde);
            if (filtros.fecha_hasta) params.append('fecha_hasta', filtros.fecha_hasta);

            const response = await api.get(`/api/verificaciones/historial?${params}`);
            setData(response.data);
        } catch (error: any) {
            console.error('Error fetching historial FULL:', error);
            if (error.response) {
                console.error('Server Response Data:', error.response.data);
                console.error('Server Status:', error.response.status);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = () => {
        setPagina(1);
        fetchHistorial();
    };

    const handleExport = async () => {
        // TODO: Implement CSV export
        alert('Exportación en desarrollo');
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleString('es-PE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getDecisionBadge = (decision: string, padResult: string) => {
        if (decision === 'ACCEPT') {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    <CheckCircle className="w-3 h-3" />
                    Aprobado
                </span>
            );
        }
        if (padResult === 'fake') {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    <AlertTriangle className="w-3 h-3" />
                    Ataque PAD
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                <XCircle className="w-3 h-3" />
                Rechazado
            </span>
        );
    };

    // Modal state
    const [selectedVerif, setSelectedVerif] = useState<Verificacion | null>(null);

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Historial de Verificaciones</h1>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setShowFilters(!showFilters)}>
                        <Filter className="w-4 h-4 mr-2" />
                        Filtros
                    </Button>
                    <Button variant="outline" onClick={handleExport}>
                        <Download className="w-4 h-4 mr-2" />
                        Exportar
                    </Button>
                </div>
            </div>

            {/* Filters Panel */}
            {showFilters && (
                <Card className="mb-4">
                    <CardContent className="pt-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">DNI</label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 border rounded-md"
                                    placeholder="Buscar DNI..."
                                    value={filtros.dni}
                                    onChange={(e) => setFiltros({ ...filtros, dni: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Decisión</label>
                                <select
                                    className="w-full px-3 py-2 border rounded-md"
                                    value={filtros.decision}
                                    onChange={(e) => setFiltros({ ...filtros, decision: e.target.value })}
                                >
                                    <option value="">Todas</option>
                                    <option value="ACCEPT">Aprobadas</option>
                                    <option value="REJECT">Rechazadas</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Desde</label>
                                <input
                                    type="date"
                                    className="w-full px-3 py-2 border rounded-md"
                                    value={filtros.fecha_desde}
                                    onChange={(e) => setFiltros({ ...filtros, fecha_desde: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Hasta</label>
                                <input
                                    type="date"
                                    className="w-full px-3 py-2 border rounded-md"
                                    value={filtros.fecha_hasta}
                                    onChange={(e) => setFiltros({ ...filtros, fecha_hasta: e.target.value })}
                                />
                            </div>
                            <div className="flex items-end">
                                <Button onClick={handleSearch} className="w-full">
                                    <Search className="w-4 h-4 mr-2" />
                                    Buscar
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Results Table */}
            <Card>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="p-8 text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                            <p className="mt-2 text-gray-500">Cargando...</p>
                        </div>
                    ) : data && data.datos.length > 0 ? (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50 border-b">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">DNI</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Resultado</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Similaridad</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tiempo</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Operador</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Centro</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {data.datos.map((v) => (
                                            <tr
                                                key={v.id}
                                                className="hover:bg-blue-50 cursor-pointer transition-colors"
                                                onClick={() => setSelectedVerif(v)}
                                            >
                                                <td className="px-4 py-3 text-sm">{formatDate(v.timestamp)}</td>
                                                <td className="px-4 py-3 text-sm font-mono">{v.dni}</td>
                                                <td className="px-4 py-3">{getDecisionBadge(v.decision, v.pad_result)}</td>
                                                <td className="px-4 py-3 text-sm">
                                                    <span className={v.similarity >= 0.5 ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>
                                                        {(v.similarity * 100).toFixed(1)}%
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-500 font-mono">
                                                    {v.tiempo_procesamiento_ms ? `${v.tiempo_procesamiento_ms}ms` : '-'}
                                                </td>
                                                <td className="px-4 py-3 text-sm">{v.operador_nombre || '-'}</td>
                                                <td className="px-4 py-3 text-sm">{v.centro_nombre || '-'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            <div className="flex items-center justify-between px-4 py-3 border-t">
                                <div className="text-sm text-gray-500">
                                    Mostrando {((pagina - 1) * porPagina) + 1} - {Math.min(pagina * porPagina, data.total)} de {data.total}
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setPagina(p => Math.max(1, p - 1))}
                                        disabled={pagina === 1}
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </Button>
                                    <span className="px-3 py-1 text-sm">
                                        {pagina} / {data.total_paginas}
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setPagina(p => Math.min(data.total_paginas, p + 1))}
                                        disabled={pagina === data.total_paginas}
                                    >
                                        <ChevronRight className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="p-8 text-center text-gray-500">
                            No se encontraron verificaciones
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* DETAIL MODAL */}
            {selectedVerif && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white z-10">
                            <h2 className="text-xl font-bold">Detalle de Verificación #{selectedVerif.id}</h2>
                            <button onClick={() => setSelectedVerif(null)} className="text-gray-500 hover:text-gray-700">
                                <XCircle className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Left Column: Images */}
                            <div>
                                <h3 className="font-semibold mb-3 text-gray-700">Evidencia Visual</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="border rounded p-2 text-center bg-gray-50">
                                        <div className="text-xs text-gray-500 mb-1">IMAGEN REGISTRADA</div>
                                        <img
                                            src={`${api.defaults.baseURL}/api/personas/${selectedVerif.dni}/foto`}
                                            alt="Registrada"
                                            className="w-full h-40 object-cover rounded"
                                            onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150?text=No+Image' }}
                                        />
                                    </div>
                                    <div className="border rounded p-2 text-center bg-gray-50">
                                        <div className="text-xs text-gray-500 mb-1">IMAGEN CAPTURADA</div>
                                        <img
                                            src={`${api.defaults.baseURL}/api/verificaciones/${selectedVerif.id}/imagen`}
                                            alt="Capturada"
                                            className="w-full h-40 object-cover rounded"
                                            onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150?text=No+Image' }}
                                        />
                                    </div>
                                </div>

                                <div className="mt-4 p-4 bg-gray-50 rounded border">
                                    <div className="grid grid-cols-2 gap-y-2 text-sm">
                                        <span className="text-gray-500">DNI:</span>
                                        <span className="font-mono font-bold">{selectedVerif.dni}</span>

                                        <span className="text-gray-500">Fecha:</span>
                                        <span>{formatDate(selectedVerif.timestamp)}</span>

                                        <span className="text-gray-500">Operador:</span>
                                        <span>{selectedVerif.operador_nombre || 'Sistema'}</span>

                                        <span className="text-gray-500">Centro:</span>
                                        <span>{selectedVerif.centro_nombre || 'N/A'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column: Technical Details */}
                            <div>
                                <h3 className="font-semibold mb-3 text-gray-700">Análisis Técnico</h3>

                                <div className="space-y-4">
                                    {/* Main Decision */}
                                    <div className={`p-4 rounded-lg flex items-center justify-between ${selectedVerif.decision === 'ACCEPT' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                                        }`}>
                                        <div>
                                            <div className="text-xs font-bold uppercase text-gray-500">Decisión Final</div>
                                            <div className={`text-lg font-bold ${selectedVerif.decision === 'ACCEPT' ? 'text-green-700' : 'text-red-700'
                                                }`}>
                                                {selectedVerif.decision === 'ACCEPT' ? 'APROBADO' : 'RECHAZADO'}
                                            </div>
                                        </div>
                                        {selectedVerif.decision !== 'ACCEPT' && (
                                            <div className="text-right">
                                                <div className="text-xs text-red-500 font-bold">MOTIVO</div>
                                                <div className="text-sm text-red-700">{selectedVerif.motivo_rechazo || 'No especificado'}</div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Scores */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="border rounded p-3">
                                            <div className="text-xs text-gray-500 mb-1">SIMILITUD FACIAL</div>
                                            <div className="text-2xl font-mono font-bold">
                                                {(selectedVerif.similarity * 100).toFixed(1)}%
                                            </div>
                                            <div className="w-full bg-gray-200 h-1.5 rounded-full mt-2 overflow-hidden">
                                                <div
                                                    className={`h-full ${selectedVerif.similarity >= 0.5 ? 'bg-green-500' : 'bg-red-500'}`}
                                                    style={{ width: `${Math.min(selectedVerif.similarity * 100, 100)}%` }}
                                                ></div>
                                            </div>
                                        </div>

                                        <div className="border rounded p-3">
                                            <div className="text-xs text-gray-500 mb-1">SCORE PAD (Spoofing)</div>
                                            <div className="text-2xl font-mono font-bold">
                                                {selectedVerif.pad_score ? (selectedVerif.pad_score * 100).toFixed(1) : '-'}%
                                            </div>
                                            <div className="text-xs text-gray-400 mt-1">
                                                {selectedVerif.pad_result === 'real' ? 'REAL' : 'FAKE'}
                                            </div>
                                        </div>
                                    </div>

                                    {/* PAD Details */}
                                    {selectedVerif.pad_detalles && (
                                        <div className="border rounded p-3 bg-slate-50">
                                            <div className="text-xs font-bold text-gray-500 mb-2 border-b pb-1">DETALLES ANTI-SPOOFING</div>
                                            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs font-mono">
                                                {Object.entries(selectedVerif.pad_detalles as object).map(([key, val]) => (
                                                    <div key={key} className="flex justify-between">
                                                        <span className="text-gray-600 capitalize">
                                                            {key.replace('_score', '').replace('border', 'Bordes').replace('moire', 'Moiré').replace('texture', 'Textura').replace('reflection', 'Reflejos').replace('color', 'Color')}
                                                            :</span>
                                                        <span className="font-bold">
                                                            {typeof val === 'number' ? val.toFixed(3) : val}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Timing */}
                                    <div className="flex justify-between text-xs text-gray-500 pt-2 border-t">
                                        <span>Procesamiento Total:</span>
                                        <span className="font-mono">{selectedVerif.tiempo_procesamiento_ms || '-'} ms</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 border-t bg-gray-50 flex justify-end">
                            <Button onClick={() => setSelectedVerif(null)}>Cerrar</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
