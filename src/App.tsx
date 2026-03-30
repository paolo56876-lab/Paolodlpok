/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Play, Download, ExternalLink, Code2, LayoutTemplate, Loader2, Sparkles, AlertCircle, Zap } from 'lucide-react';

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setError('');
    setGeneratedCode('');
    setActiveTab('code'); // Mostrar el código mientras se genera
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContentStream({
        model: 'gemini-3-flash-preview',
        contents: `Crea una aplicación web de un solo archivo basada en esta descripción: ${prompt}`,
        config: {
          systemInstruction: `Eres un desarrollador web experto. Tu tarea es crear una aplicación web completa y funcional en un solo archivo HTML basada en la solicitud del usuario.
Reglas estrictas:
1. El resultado DEBE ser un único archivo HTML que contenga todo el HTML, CSS y JavaScript necesario.
2. Usa bibliotecas modernas a través de CDN si es necesario (por ejemplo, Tailwind CSS via script de CDN, React, Vue, D3, etc.).
3. NO envuelvas el resultado en bloques de markdown como \`\`\`html.
4. Devuelve ÚNICAMENTE el código HTML en bruto, comenzando con <!DOCTYPE html>.
5. Asegúrate de que la aplicación sea responsiva y tenga un diseño moderno y atractivo.`,
          temperature: 0.7,
        }
      });

      let fullText = '';
      for await (const chunk of response) {
        fullText += chunk.text;
        setGeneratedCode(fullText);
      }
      
      // Clean up markdown code blocks if the model still outputs them
      let text = fullText.trim();
      if (text.startsWith('```html')) {
        text = text.substring(7);
      } else if (text.startsWith('```')) {
        text = text.substring(3);
      }
      if (text.endsWith('```')) {
        text = text.substring(0, text.length - 3);
      }
      
      setGeneratedCode(text.trim());
      setActiveTab('preview');
    } catch (err: any) {
      console.error("Generation error:", err);
      setError(err.message || 'Ocurrió un error al generar la aplicación.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!generatedCode) return;
    const blob = new Blob([generatedCode], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'index.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleOpenLink = () => {
    if (!generatedCode) return;
    const blob = new Blob([generatedCode], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#030303] text-neutral-50 font-sans selection:bg-purple-500/30 overflow-hidden flex flex-col relative">
      {/* Background effects */}
      <div className="absolute top-0 z-0 h-screen w-screen bg-[#000000] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))] pointer-events-none"></div>

      {/* Header */}
      <header className="flex-none px-6 py-4 flex items-center justify-between border-b border-white/5 bg-black/20 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-purple-600 to-blue-600 p-2 rounded-xl shadow-lg shadow-purple-500/20">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60 tracking-tight">
            Paolo3 Builder
          </h1>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-purple-200 shadow-inner">
          <Zap className="w-3 h-3 text-purple-400" />
          Motor: Paolo3
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col md:flex-row p-4 gap-4 overflow-hidden z-10">
        
        {/* Left Panel - Input */}
        <div className="w-full md:w-[400px] flex flex-col gap-4">
          <div className="flex-1 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-5 flex flex-col shadow-2xl">
            <label htmlFor="prompt" className="text-sm font-semibold text-neutral-200 mb-3 flex items-center gap-2">
              ¿Qué vamos a crear hoy?
            </label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe tu aplicación web en detalle... Ej: Un dashboard de finanzas con modo oscuro y gráficos."
              className="flex-1 w-full bg-black/20 border border-white/5 rounded-2xl p-4 text-neutral-100 placeholder:text-neutral-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 resize-none transition-all"
            />
            
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="mt-4 w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 disabled:from-neutral-800 disabled:to-neutral-800 disabled:text-neutral-500 text-white font-semibold py-3.5 px-4 rounded-2xl transition-all shadow-lg shadow-purple-500/25 disabled:shadow-none flex items-center justify-center gap-2 group"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Procesando con Paolo3...
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  Generar Aplicación
                </>
              )}
            </button>

            {error && (
              <div className="mt-4 bg-red-500/10 border border-red-500/20 text-red-400 p-3.5 rounded-2xl text-sm flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Output */}
        <div className="flex-1 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl flex flex-col overflow-hidden shadow-2xl relative">
          {generatedCode ? (
            <>
              {/* Output Toolbar */}
              <div className="border-b border-white/10 p-3 flex items-center justify-between bg-black/20">
                <div className="flex bg-black/40 border border-white/5 rounded-xl p-1">
                  <button
                    onClick={() => setActiveTab('preview')}
                    className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      activeTab === 'preview' 
                        ? 'bg-white/10 text-white shadow-md' 
                        : 'text-neutral-400 hover:text-neutral-200 hover:bg-white/5'
                    }`}
                  >
                    <LayoutTemplate className="w-4 h-4" />
                    Vista Previa
                  </button>
                  <button
                    onClick={() => setActiveTab('code')}
                    className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      activeTab === 'code' 
                        ? 'bg-white/10 text-white shadow-md' 
                        : 'text-neutral-400 hover:text-neutral-200 hover:bg-white/5'
                    }`}
                  >
                    <Code2 className="w-4 h-4" />
                    Código
                  </button>
                </div>

                <div className="flex items-center gap-2 pr-1">
                  <button
                    onClick={handleOpenLink}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-neutral-400 hover:text-white hover:bg-white/10 rounded-xl transition-all"
                    title="Abrir en nueva pestaña"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-white text-black hover:bg-neutral-200 rounded-xl transition-all shadow-lg"
                  >
                    <Download className="w-4 h-4" />
                    <span className="hidden sm:inline">Exportar</span>
                  </button>
                </div>
              </div>

              {/* Output Content */}
              <div className="flex-1 relative bg-black/40">
                {activeTab === 'preview' ? (
                  <iframe
                    srcDoc={generatedCode}
                    className="w-full h-full border-none bg-white"
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
                    title="Preview"
                  />
                ) : (
                  <div className="w-full h-full overflow-auto p-6">
                    <pre className="text-sm font-mono text-neutral-300 whitespace-pre-wrap">
                      <code>{generatedCode}</code>
                    </pre>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-neutral-500 p-8 text-center">
              <div className="w-20 h-20 mb-6 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-blue-500/20 opacity-50"></div>
                <Sparkles className="w-10 h-10 text-neutral-400 relative z-10" />
              </div>
              <h2 className="text-2xl font-semibold text-neutral-200 mb-3 tracking-tight">Lienzo en blanco</h2>
              <p className="max-w-md text-neutral-400 leading-relaxed">
                Describe la aplicación que imaginas en el panel izquierdo. Paolo3 se encargará de escribir todo el código por ti.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
