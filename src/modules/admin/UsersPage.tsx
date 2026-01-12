import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Users, Plus, Edit, Trash2 } from 'lucide-react';
import api from '../../services/api';

interface Usuario {
    id: number;
    username: string;
    nombre_completo: string;
    rol: string;
    centro_id: number | null;
    activo: boolean;
    created_at: string;
}

interface Centro {
    id: number;
    nombre: string;
}

export default function UsersPage() {
    const [users, setUsers] = useState<Usuario[]>([]);
    const [centros, setCentros] = useState<Centro[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState<Usuario | null>(null);
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        nombre_completo: '',
        rol: 'OPERADOR',
        centro_id: null as number | null,
    });

    useEffect(() => {
        fetchUsers();
        fetchCentros();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await api.get('/api/usuarios');
            setUsers(response.data);
        } catch (err) {
            console.error('Error fetching users:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchCentros = async () => {
        try {
            const response = await api.get('/api/centros');
            setCentros(response.data);
        } catch (err) {
            console.error('Error fetching centros:', err);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingUser) {
                await api.put(`/api/usuarios/${editingUser.id}`, formData);
            } else {
                await api.post('/api/usuarios', formData);
            }
            setShowModal(false);
            setEditingUser(null);
            setFormData({ username: '', password: '', nombre_completo: '', rol: 'OPERADOR', centro_id: null });
            fetchUsers();
        } catch (err: any) {
            alert(err.response?.data?.detail || 'Error al guardar usuario');
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('¿Desactivar este usuario?')) return;
        try {
            await api.delete(`/api/usuarios/${id}`);
            fetchUsers();
        } catch (err) {
            alert('Error al desactivar usuario');
        }
    };

    const openCreateModal = () => {
        setEditingUser(null);
        setFormData({ username: '', password: '', nombre_completo: '', rol: 'OPERADOR', centro_id: null });
        setShowModal(true);
    };

    const openEditModal = (user: Usuario) => {
        setEditingUser(user);
        setFormData({
            username: user.username,
            password: '',
            nombre_completo: user.nombre_completo,
            rol: user.rol,
            centro_id: user.centro_id,
        });
        setShowModal(true);
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Users className="h-6 w-6" />
                    Gestión de Usuarios
                </h1>
                <Button onClick={openCreateModal}>
                    <Plus className="h-4 w-4 mr-2" />
                    Crear Usuario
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
                                        <th className="text-left p-2">Usuario</th>
                                        <th className="text-left p-2">Nombre Completo</th>
                                        <th className="text-left p-2">Rol</th>
                                        <th className="text-left p-2">Centro</th>
                                        <th className="text-left p-2">Estado</th>
                                        <th className="text-left p-2">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((user) => (
                                        <tr key={user.id} className="border-b hover:bg-gray-50">
                                            <td className="p-2">{user.username}</td>
                                            <td className="p-2">{user.nombre_completo}</td>
                                            <td className="p-2">
                                                <span className={`px-2 py-1 rounded text-xs ${user.rol === 'ADMIN' ? 'bg-purple-100 text-purple-800' :
                                                    user.rol === 'SUPERVISOR' ? 'bg-blue-100 text-blue-800' :
                                                        'bg-green-100 text-green-800'
                                                    }`}>
                                                    {user.rol}
                                                </span>
                                            </td>
                                            <td className="p-2">
                                                {user.centro_id
                                                    ? centros.find(c => c.id === user.centro_id)?.nombre || `Centro ${user.centro_id}`
                                                    : <span className="text-gray-400">-</span>
                                                }
                                            </td>
                                            <td className="p-2">
                                                <span className={`px-2 py-1 rounded text-xs ${user.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                                    }`}>
                                                    {user.activo ? 'Activo' : 'Inactivo'}
                                                </span>
                                            </td>
                                            <td className="p-2">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => openEditModal(user)}
                                                        className="p-1 hover:bg-gray-200 rounded"
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(user.id)}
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
                            <CardTitle>{editingUser ? 'Editar Usuario' : 'Crear Usuario'}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <Label>Usuario</Label>
                                    <Input
                                        value={formData.username}
                                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                        required
                                        disabled={!!editingUser}
                                    />
                                </div>
                                <div>
                                    <Label>Contraseña {editingUser && '(dejar vacío para no cambiar)'}</Label>
                                    <Input
                                        type="password"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        required={!editingUser}
                                    />
                                </div>
                                <div>
                                    <Label>Nombre Completo</Label>
                                    <Input
                                        value={formData.nombre_completo}
                                        onChange={(e) => setFormData({ ...formData, nombre_completo: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <Label>Rol</Label>
                                    <select
                                        value={formData.rol}
                                        onChange={(e) => setFormData({ ...formData, rol: e.target.value, centro_id: e.target.value === 'ADMIN' ? null : formData.centro_id })}
                                        className="w-full border rounded p-2"
                                    >
                                        <option value="ADMIN">Administrador</option>
                                        <option value="SUPERVISOR">Supervisor</option>
                                        <option value="OPERADOR">Operador</option>
                                    </select>
                                </div>
                                {formData.rol !== 'ADMIN' && (
                                    <div>
                                        <Label>Centro de Votación *</Label>
                                        <select
                                            value={formData.centro_id ?? ''}
                                            onChange={(e) => setFormData({ ...formData, centro_id: e.target.value ? parseInt(e.target.value) : null })}
                                            className="w-full border rounded p-2"
                                            required
                                        >
                                            <option value="">Seleccionar centro...</option>
                                            {centros.map(centro => (
                                                <option key={centro.id} value={centro.id}>{centro.nombre}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                                <div className="flex gap-2 justify-end">
                                    <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                                        Cancelar
                                    </Button>
                                    <Button type="submit">
                                        {editingUser ? 'Actualizar' : 'Crear'}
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
