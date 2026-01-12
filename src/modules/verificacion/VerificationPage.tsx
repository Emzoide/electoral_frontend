import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../../services/api';
import { CameraCapture } from '../../components/shared/CameraCapture';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { AlertCircle, CheckCircle, Search, ShieldAlert, BadgeCheck } from 'lucide-react';
import { cn } from '../../lib/utils';
import dayjs from 'dayjs';

interface ResultData {
    dni: string;
    similarity: number;
    pad: string;
    decision: string;
    message: string;
}

export default function VerificationPage() {
    const { register, getValues, formState: { errors } } = useForm();
    const [image, setImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<ResultData | null>(null);
    const [error, setError] = useState('');

    const handleVerify = async () => {
        const dni = getValues("dni");
        if (!dni) {
            setError("Por favor ingrese un DNI primero");
            return;
        }
        if (!image) {
            setError("Por favor capture una imagen del rostro");
            return;
        }

        setIsLoading(true);
        setError("");
        setResult(null);

        try {
            const payload = {
                dni: dni,
                imagen: image
            };

            // Remove prefix if present "data:image/jpeg;base64,"
            if (payload.imagen.startsWith("data:")) {
                payload.imagen = payload.imagen.split(",")[1];
            }

            const response = await api.post('/api/verificar', payload);
            setResult(response.data);
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.detail || "Error en la verificación");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold tracking-tight mb-6">Verificación de Identidad</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Input Column */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Datos del Elector</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="dni">Documento Nacional de Identidad (DNI)</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="dni"
                                        placeholder="Ingrese DNI"
                                        className="text-lg tracking-widest"
                                        {...register("dni", { required: true, minLength: 8 })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2 pt-2">
                                <Label>Captura Biométrica</Label>
                                <CameraCapture onCapture={setImage} label="Capturar Rostro" />
                            </div>

                            <Button
                                className="w-full h-12 text-lg mt-4"
                                size="lg"
                                onClick={handleVerify}
                                disabled={isLoading || !image}
                            >
                                {isLoading ? "Verificando..." : "Verificar Identidad"}
                            </Button>

                            {error && (
                                <div className="p-4 bg-red-50 text-red-600 rounded-lg flex items-center gap-2">
                                    <AlertCircle className="h-5 w-5" />
                                    {error}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Result Column */}
                <div className="space-y-6">
                    {result ? (
                        <Card className={cn(
                            "border-2 h-full flex flex-col justify-center items-center p-8 text-center transition-all animate-in fade-in zoom-in duration-500",
                            result.decision === "ACCEPT" ? "border-green-500 bg-green-50/50 dark:bg-green-900/10" : "border-red-500 bg-red-50/50 dark:bg-red-900/10"
                        )}>
                            <div className="mb-6">
                                {result.decision === "ACCEPT" ? (
                                    <div className="h-32 w-32 rounded-full bg-green-100 flex items-center justify-center mx-auto text-green-600">
                                        <BadgeCheck className="h-20 w-20" />
                                    </div>
                                ) : (
                                    <div className="h-32 w-32 rounded-full bg-red-100 flex items-center justify-center mx-auto text-red-600">
                                        <ShieldAlert className="h-20 w-20" />
                                    </div>
                                )}
                            </div>

                            <h2 className={cn(
                                "text-4xl font-extrabold mb-2",
                                result.decision === "ACCEPT" ? "text-green-700" : "text-red-700"
                            )}>
                                {result.decision === "ACCEPT" ? "APROBADO" : "RECHAZADO"}
                            </h2>

                            <p className="text-xl text-muted-foreground mb-8">
                                {result.message}
                            </p>

                            <div className="grid grid-cols-2 gap-4 w-full">
                                <div className="bg-background p-4 rounded-lg shadow-sm border">
                                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Similitud</p>
                                    <p className="text-2xl font-mono font-bold">{(result.similarity * 100).toFixed(1)}%</p>
                                    <div className="w-full bg-secondary h-2 rounded-full mt-2 overflow-hidden">
                                        <div
                                            className={cn("h-full", result.similarity > 0.5 ? "bg-green-500" : "bg-red-500")}
                                            style={{ width: `${Math.min(result.similarity * 100, 100)}%` }}
                                        />
                                    </div>
                                </div>
                                <div className="bg-background p-4 rounded-lg shadow-sm border">
                                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Prueba de Vida</p>
                                    <p className={cn("text-2xl font-bold uppercase", result.pad === "real" ? "text-green-600" : "text-red-600")}>
                                        {result.pad === "real" ? "REAL" : "FAKE"}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-8 text-xs text-muted-foreground">
                                Fecha: {dayjs().format('DD/MM/YYYY HH:mm:ss')}
                            </div>
                        </Card>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-muted-foreground bg-muted/20 border-2 border-dashed rounded-xl p-12">
                            <Search className="h-16 w-16 mb-4 opacity-20" />
                            <p className="text-lg font-medium opacity-50">Los resultados aparecerán aquí</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
