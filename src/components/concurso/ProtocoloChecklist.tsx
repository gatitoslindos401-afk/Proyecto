import React, { useState } from 'react';
import { ListChecks, Plus, Trash2 } from 'lucide-react';
import { Todo } from '@/types/concurso';
import { TAREAS_PROTOCOLO_INICIALES } from '@/data/mockConcurso';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Badge } from '@/components/ui/Badge';

export function ProtocoloChecklist() {
  const [todos, setTodos] = useState<Todo[]>(TAREAS_PROTOCOLO_INICIALES);
  const [nuevoTexto, setNuevoTexto] = useState<string>('');
  const [categoria, setCategoria] = useState<Todo['categoria']>('Audio');

  // Estado derivado (completedCount, totalCount, porcentaje)
  const totalCount = todos.length;
  const completedCount = todos.filter((t) => t.completado).length;
  const porcentaje = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const agregarTarea = () => {
    const limpio = nuevoTexto.trim();
    if (!limpio) return;
    const nueva: Todo = {
      id: `todo-${Date.now()}`,
      texto: limpio,
      completado: false,
      categoria,
    };
    setTodos((prev) => [...prev, nueva]);
    setNuevoTexto('');
  };

  const manejarKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      agregarTarea();
    }
  };

  const alternarTodo = (id: string, checked: boolean) => {
    setTodos((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completado: checked } : item))
    );
  };

  const eliminarTodo = (id: string) => {
    setTodos((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--app-border)] pb-4">
        <div className="flex items-center gap-2.5">
          <ListChecks className="h-5 w-5 text-[#6D3C52] dark:text-[#FADCD5]" />
          <h3 className="text-lg font-bold">Lista de verificación operativa de sala</h3>
        </div>
        <Badge tipo={porcentaje === 100 ? 'exito' : 'info'}>
          {completedCount} de {totalCount} ({porcentaje}%)
        </Badge>
      </div>

      {/* Barra de progreso derivada */}
      <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#E5DCEB] dark:bg-[#1B0C1A]">
        <div
          className="h-full rounded-full bg-[#6D3C52] dark:bg-[#9381FF] transition-all duration-300"
          style={{ width: `${porcentaje}%` }}
        />
      </div>

      {/* Formulario controlado */}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={nuevoTexto}
          onChange={(e) => setNuevoTexto(e.target.value)}
          onKeyDown={manejarKeyDown}
          placeholder="Agregar punto de verificación técnica..."
          aria-label="Nuevo punto de verificación"
          className="min-h-[44px] flex-1 rounded-[12px] border border-[var(--app-input-border)] bg-[var(--app-surface)] px-3.5 text-sm text-[var(--app-text)] placeholder:text-[var(--app-text-muted)]"
        />
        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value as Todo['categoria'])}
          aria-label="Categoría de verificación"
          className="min-h-[44px] rounded-[12px] border border-[var(--app-input-border)] bg-[var(--app-surface)] px-3 text-sm font-medium text-[var(--app-text)]"
        >
          <option value="Audio">Audio</option>
          <option value="Jurado">Jurado</option>
          <option value="Proyección">Proyección</option>
        </select>
        <Button type="button" size="md" onClick={agregarTarea}>
          <Plus className="h-4 w-4" />
          Añadir
        </Button>
      </div>

      {/* Renderizado condicional si la lista está vacía */}
      {todos.length === 0 ? (
        <p className="mt-4 rounded-[12px] bg-[#F3EEF6] dark:bg-[#1B0C1A] p-4 text-center text-sm text-[var(--app-text-muted)]">
          No hay tareas pendientes en el protocolo de sala.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {todos.map((item) => (
            <li
              key={item.id}
              className={`flex items-center justify-between gap-3 rounded-[12px] border px-3.5 py-2 transition-colors ${
                item.completado
                  ? 'border-[#3EB9A8]/50 bg-[#8BE8CB]/20 dark:bg-[#193A31]/30'
                  : 'border-[var(--app-border)] bg-[var(--app-surface)]'
              }`}
            >
              <div className="flex flex-1 items-center gap-3">
                <Checkbox
                  id={`chk-${item.id}`}
                  checked={item.completado}
                  onCheckedChange={(checked) => alternarTodo(item.id, checked)}
                  label={item.texto}
                />
              </div>
              <div className="flex items-center gap-2">
                <Badge tipo="neutro">{item.categoria}</Badge>
                <button
                  type="button"
                  onClick={() => eliminarTodo(item.id)}
                  aria-label={`Eliminar ${item.texto}`}
                  className="flex h-9 w-9 items-center justify-center rounded-[10px] text-[#726E68] hover:bg-[#FFDBDA] hover:text-[#570210]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}