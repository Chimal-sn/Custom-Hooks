import { useState, useRef } from 'react';

const OLLAMA_URL = 'http://localhost:11434/api/generate';
const DEFAULT_MODEL = 'deepseek-r1:1.5b';

/**
 * Custom Hook para consumir la API local de Ollama con streaming.
 */
function useOllamaHook(model = DEFAULT_MODEL) {
  const [response, setResponse] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const abortControllerRef = useRef(null);

  const resetResponse = () => {
    setResponse('');
    setError(null);
  };

  const handleSubmit = async (prompt) => {
    if (!prompt?.trim()) return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setResponse('');
    setError(null);

    try {
      const res = await fetch(OLLAMA_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          prompt,
          stream: true,
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error(
          `Error de conexión con Ollama (${res.status}). Verifica que Ollama esté ejecutándose y el modelo "${model}" esté descargado.`
        );
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.trim()) continue;

          try {
            const parsed = JSON.parse(line);
            if (parsed.response) {
              setResponse((prev) => prev + parsed.response);
            }
            if (parsed.done) {
              return;
            }
          } catch (err) {
            console.warn('Error parseando línea JSON de Ollama:', err, line);
          }
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      console.error('Error en useOllamaHook:', err);
      setError(
        err.message ||
          'No se pudo conectar con Ollama en http://localhost:11434'
      );
    } finally {
      setLoading(false);
    }
  };

  return { handleSubmit, response, error, loading, resetResponse };
}

export default useOllamaHook;
