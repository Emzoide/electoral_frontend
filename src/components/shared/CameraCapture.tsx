import React, { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Button } from '../ui/button';
import { Camera, RefreshCw, X } from 'lucide-react';
import { Card } from '../ui/card';

interface CameraCaptureProps {
    onCapture: (imageSrc: string) => void;
    label?: string;
}

export function CameraCapture({ onCapture, label = "Capturar Foto" }: CameraCaptureProps) {
    const webcamRef = useRef<Webcam>(null);
    const [image, setImage] = useState<string | null>(null);
    const [facingMode, setFacingMode] = useState<"user" | "environment">("user");

    const capture = useCallback(() => {
        const imageSrc = webcamRef.current?.getScreenshot();
        if (imageSrc) {
            setImage(imageSrc);
            onCapture(imageSrc);
        }
    }, [webcamRef, onCapture]);

    const retake = () => {
        setImage(null);
    };

    const toggleCamera = () => {
        setFacingMode(prev => prev === "user" ? "environment" : "user");
    };

    return (
        <div className="flex flex-col gap-4 items-center w-full">
            <Card className="p-1 overflow-hidden w-full max-w-md bg-black relative aspect-[3/4] sm:aspect-video flex items-center justify-center rounded-xl shadow-inner">
                {image ? (
                    <img src={image} alt="Captura" className="w-full h-full object-cover" />
                ) : (
                    <Webcam
                        audio={false}
                        ref={webcamRef}
                        screenshotFormat="image/jpeg"
                        videoConstraints={{
                            facingMode: facingMode,
                            width: 720,
                            height: 1280
                        }}
                        className="w-full h-full object-cover"
                    />
                )}

                {!image && (
                    <Button
                        variant="secondary"
                        size="icon"
                        className="absolute top-2 right-2 rounded-full bg-black/50 text-white hover:bg-black/70"
                        onClick={toggleCamera}
                        type="button"
                    >
                        <RefreshCw className="h-4 w-4" />
                    </Button>
                )}
            </Card>

            <div className="flex gap-2 w-full max-w-md">
                {image ? (
                    <Button variant="outline" className="w-full" onClick={retake} type="button">
                        <Camera className="mr-2 h-4 w-4" />
                        Tomar otra
                    </Button>
                ) : (
                    <Button className="w-full" onClick={capture} type="button">
                        <div className="h-4 w-4 rounded-full bg-white mr-2 border-2 border-current" />
                        {label}
                    </Button>
                )}
            </div>
        </div>
    );
}
