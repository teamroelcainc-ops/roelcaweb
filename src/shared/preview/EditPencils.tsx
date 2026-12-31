import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { EDITABLE_SECTIONS, editorOrigin, readEditorMessage, tellEditor } from './previewMode';
import type { EditableSectionKey } from './previewMode';
import './EditPencils.css';

type Targets = Partial<Record<EditableSectionKey, Element>>;

const SCAN_EVERY_MS = 1000;

/** Dónde está hoy cada apartado (algunos aparecen después: Opiniones cuando llegan las reseñas). */
const findTargets = (): Targets => {
  const targets: Targets = {};
  EDITABLE_SECTIONS.forEach(({ key, selector }) => {
    const element = document.querySelector(selector);
    if (element) targets[key] = element;
  });
  return targets;
};

const sameTargets = (a: Targets, b: Targets): boolean => EDITABLE_SECTIONS.every(({ key }) => a[key] === b[key]);

/**
 * Solo en la vista previa de RoelcApp: un botón «✏️ Editar» en cada apartado que le dice a la app cuál abrir.
 * La app contesta qué apartado se está editando (se marca con un borde) y puede pedir ir a uno.
 */
const EditPencils = () => {
  const [targets, setTargets] = useState<Targets>({});
  const [active, setActive] = useState<EditableSectionKey | null>(null);
  /** La app que abrió el marco (null fuera de RoelcApp: los lápices no le hablan a nadie). */
  const [origin] = useState(editorOrigin);

  useEffect(() => {
    document.body.classList.add('vista-previa');
    const scan = () => {
      const found = findTargets();
      setTargets((previous) => (sameTargets(previous, found) ? previous : found));
    };
    scan();
    const timer = window.setInterval(scan, SCAN_EVERY_MS);

    const onMessage = (event: MessageEvent) => {
      const message = readEditorMessage(event, origin);
      if (message?.tipo === 'activo') setActive(message.apartado);
      if (message?.tipo === 'ir') {
        const section = EDITABLE_SECTIONS.find(({ key }) => key === message.apartado);
        document.querySelector(section?.selector ?? '')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    window.addEventListener('message', onMessage);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('message', onMessage);
      document.body.classList.remove('vista-previa');
    };
  }, [origin]);

  // El borde del apartado en edición va como atributo: React no lo maneja en las secciones y no lo borra.
  useEffect(() => {
    EDITABLE_SECTIONS.forEach(({ key }) => targets[key]?.toggleAttribute('data-editando', key === active));
  }, [targets, active]);

  return (
    <>
      {EDITABLE_SECTIONS.map(({ key, name }) => {
        const target = targets[key];
        if (!target) return null;
        return createPortal(
          <button
            aria-label={`Editar ${name}`}
            className="edit-pencil"
            onClick={() => {
              setActive(key);
              tellEditor({ tipo: 'editar', apartado: key }, origin);
            }}
            type="button"
          >
            <span aria-hidden="true">✏️</span> Editar {name}
          </button>,
          target,
          key,
        );
      })}
    </>
  );
};

export default EditPencils;
