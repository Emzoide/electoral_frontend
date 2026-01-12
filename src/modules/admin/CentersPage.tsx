import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Building2, Plus, Edit, Trash2 } from 'lucide-react';
import api from '../../services/api';

interface Centro {
    id: number;
    nombre: string;
    direccion: string | null;
    distrito: string | null;
    provincia: string | null;
    departamento: string | null;
    activo: boolean;
    created_at: string;
}

export default function CentersPage() {
    const [centers, setCenters] = useState<Centro[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingCenter, setEditingCenter] = useState<Centro | null>(null);
    const [formData, setFormData] = useState({
        nombre: '',
        direccion: '',
        distrito: '',
        provincia: '',
        departamento: '',
    });

    useEffect(() => {
        fetchCenters();
    }, []);

    const fetchCenters = async () => {
        try {
            setLoading(true);
            const response = await api.get('/api/centros');
            setCenters(response.data);
        } catch (err) {
            console.error('Error fetching centers:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingCenter) {
                await api.put(`/api/centros/${editingCenter.id}`, formData);
            } else {
                await api.post('/api/centros', formData);
            }
            setShowModal(false);
            setEditingCenter(null);
            setFormData({ nombre: '', direccion: '', distrito: '', provincia: '', departamento: '' });
            fetchCenters();
        } catch (err: any) {
            alert(err.response?.data?.detail || 'Error al guardar centro');
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('¿Desactivar este centro de votación?')) return;
        try {
            await api.delete(`/api/centros/${id}`);
            fetchCenters();
        } catch (err) {
            alert('Error al desactivar centro');
        }
    };

    const openCreateModal = () => {
        setEditingCenter(null);
        setFormData({ nombre: '', direccion: '', distrito: '', provincia: '', departamento: '' });
        setShowModal(true);
    };

    const openEditModal = (center: Centro) => {
        setEditingCenter(center);
        setFormData({
            nombre: center.nombre,
            direccion: center.direccion || '',
            distrito: center.distrito || '',
            provincia: center.provincia || '',
            departamento: center.departamento || '',
        });
        setShowModal(true);
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Building2 className="h-6 w-6" />
                    Centros de Votación
                </h1>
                <Button onClick={openCreateModal}>
                    <Plus className="h-4 w-4 mr-2" />
                    Crear Centro
                </Button>
            </div>

            <Card>
                <CardContent className="p-6">
                    {loading ? (
                        <p>Cargando...</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left p-2">Nombre</th>
                                        <th className="text-left p-2">Dirección</th>
                                        <th className="text-left p-2">Distrito</th>
                                        <th className="text-left p-2">Provincia</th>
                                        <th className="text-left p-2">Departamento</th>
                                        <th className="text-left p-2">Estado</th>
                                        <th className="text-left p-2">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {centers.map((center) => (
                                        <tr key={center.id} className="border-b hover:bg-gray-50">
                                            <td className="p-2 font-medium">{center.nombre}</td>
                                            <td className="p-2">{center.direccion || '-'}</td>
                                            <td className="p-2">{center.distrito || '-'}</td>
                                            <td className="p-2">{center.provincia || '-'}</td>
                                            <td className="p-2">{center.departamento || '-'}</td>
                                            <td className="p-2">
                                                <span className={`px-2 py-1 rounded text-xs ${center.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                                    }`}>
                                                    {center.activo ? 'Activo' : 'Inactivo'}
                                                </span>
                                            </td>
                                            <td className="p-2">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => openEditModal(center)}
                                                        className="p-1 hover:bg-gray-200 rounded"
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(center.id)}
                                                        className="p-1 hover:bg-red-100 rounded text-red-600"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <Card className="w-full max-w-md">
                        <CardHeader>
                            <CardTitle>{editingCenter ? 'Editar Centro' : 'Crear Centro'}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <Label>Nombre</Label>
                                    <Input
                                        value={formData.nombre}
                                        onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <Label>Dirección</Label>
                                    <Input
                                        value={formData.direccion}
                                        onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <Label>Distrito</Label>
                                    <Input
                                        value={formData.distrito}
                                        onChange={(e) => setFormData({ ...formData, distrito: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <Label>Provincia</Label>
                                    <Input
                                        value={formData.provincia}
                                        onChange={(e) => setFormData({ ...formData, provincia: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <Label>Departamento</Label>
                                    <Input
                                        value={formData.departamento}
                                        onChange={(e) => setFormData({ ...formData, departamento: e.target.value })}
                                    />
                                </div>
                                <div className="flex gap-2 justify-end">
                                    <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                                        Cancelar
                                    </Button>
                                    <Button type="submit">
                                        {editingCenter ? 'Actualizar' : 'Crear'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}
