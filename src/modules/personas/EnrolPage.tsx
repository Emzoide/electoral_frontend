import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../../services/api';
import { CameraCapture } from '../../components/shared/CameraCapture';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { AlertCircle, CheckCircle, Save, XCircle } from 'lucide-react';

export default function EnrolPage() {
    const { register, handleSubmit, reset, formState: { errors } } = useForm();
    const [image, setImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState<string | null>(null);
    const [error, setError] = useState('');

    const onSubmit = async (data: any) => {
        if (!image) {
            setError("Debe capturar una foto del rostro");
            return;
        }

        setIsLoading(true);
        setError("");
        setSuccess(null);

        try {
            const payload = {
                ...data,
                imagen: image.startsWith("data:") ? image.split(",")[1] : image
            };

            await api.post('/api/registrar_persona', payload);
            setSuccess(`Persona con DNI ${data.dni} registrada correctamente`);
            reset();
            setImage(null);
            const fileInput = document.getElementById('file-upload') as HTMLInputElement;
            if (fileInput) fileInput.value = '';
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.detail || "Error al registrar persona");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-4 md:p-8 max-w-2xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold tracking-tight mb-6">Registro de Elector</h1>

            <Card>
                <CardHeader>
                    <CardTitle>Enrolamiento Biométrico</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="dni">DNI</Label>
                                <Input id="dni" {...register("dni", { required: "Requerido", minLength: 8 })} placeholder="12345678" />
                                {errors.dni && <span className="text-red-500 text-xs">{errors.dni.message as string}</span>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="fecha_nacimiento">Fecha Nacimiento</Label>
                                <Input type="date" id="fecha_nacimiento" {...register("fecha_nacimiento")} />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="nombres">Nombres</Label>
                                <Input id="nombres" {...register("nombres", { required: "Requerido" })} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="apellidos">Apellidos</Label>
                                <Input id="apellidos" {...register("apellidos", { required: "Requerido" })} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="direccion">Dirección</Label>
                            <Input id="direccion" {...register("direccion")} />
                        </div>

                        <div className="space-y-2 pt-4">
                            <Label>Fotografía Facial</Label>
                            <div className="space-y-4">
                                <CameraCapture onCapture={(img) => {
                                    setImage(img);
                                    setError('');
                                    const fileInput = document.getElementById('file-upload') as HTMLInputElement;
                                    if (fileInput) fileInput.value = '';
                                }} label="Capturar Rostro con Cámara" />

                                <div className="text-center text-sm text-muted-foreground">- O -</div>

                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="file-upload" className="cursor-pointer bg-secondary text-secondary-foreground hover:bg-secondary/80 h-10 px-4 py-2 rounded-md flex items-center justify-center text-sm font-medium transition-colors">
                                        Subir desde Galería
                                    </Label>
                                    <Input
                                        id="file-upload"
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                const reader = new FileReader();
                                                reader.onloadend = () => {
                                                    const result = reader.result as string;
                                                    setImage(result);
                                                    setError('');
                                                };
                                                reader.readAsDataURL(file);
                                            }
                                        }}
                                    />
                                    {image && (
                                        <div className="mt-2 relative w-full h-48 bg-muted rounded-md overflow-hidden border border-border">
                                            <img src={image} alt="Preview" className="w-full h-full object-contain" />
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                type="button"
                                                className="absolute top-2 right-2 bg-white/80 hover:bg-white text-black"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    setImage(null);
                                                    const el = document.getElementById('file-upload') as HTMLInputElement;
                                                    if (el) el.value = '';
                                                }}
                                            >
                                                <XCircle className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 bg-red-50 text-red-600 rounded-md flex items-center gap-2">
                                <AlertCircle className="h-4 w-4" />
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="p-3 bg-green-50 text-green-600 rounded-md flex items-center gap-2">
                                <CheckCircle className="h-4 w-4" />
                                {success}
                            </div>
                        )}

                        <Button type="submit" className="w-full" disabled={isLoading}>
                            <Save className="mr-2 h-4 w-4" />
                            {isLoading ? "Guardando..." : "Registrar Persona"}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
