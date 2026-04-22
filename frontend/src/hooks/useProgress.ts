import { useEffect, useState, useRef } from "react";

export const useProgress = (jobId?: string) => {
    const [progress, setProgress] = useState(0);
    const [isComplete, setIsComplete] = useState(false);
    const [failures, setFailures] = useState<string[]>([]);
    const [zipUrl, setZipUrl] = useState<string | null>(null);
    const wsRef = useRef<WebSocket | null>(null);

    useEffect(() => {
        if (!jobId) return;

        setProgress(0);
        setIsComplete(false);
        setFailures([]);

        const ws = new WebSocket(`ws://localhost:3002?jobId=${jobId}`);
        wsRef.current = ws;

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            setProgress(data.progress);
            if (data.failed) {
                setFailures(prev => [...prev, data.failed]);
            }
            if (data.complete) {
                setIsComplete(true);
                if (data.zipUrl) setZipUrl(data.zipUrl);
            }
        };

        ws.onerror = () => {
            console.error("WebSocket error");
        };

        return () => {
            ws.close();
            wsRef.current = null;
        };
    }, [jobId]);

    const reset = () => {
        setProgress(0);
        setIsComplete(false);
        setFailures([]);
    };

    return { progress, isComplete, failures, reset, zipUrl };
};