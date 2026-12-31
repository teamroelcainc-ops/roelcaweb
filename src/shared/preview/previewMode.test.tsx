// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSiteContent } from '../siteContent/SiteContentContext';
import SiteContentProvider from '../siteContent/SiteContentProvider';
import EditPencils from './EditPencils';
import { isEditorOrigin, readEditorMessage } from './previewMode';

const APP = 'https://app.roelca.com';
const preview = vi.hoisted(() => ({ on: true, origin: 'https://app.roelca.com' as string | null }));

vi.mock('./previewMode', async (original) => {
  const real = await original<typeof import('./previewMode')>();
  return { ...real, isPreviewMode: () => preview.on, editorOrigin: () => preview.origin };
});

const fromApp = (data: unknown, origin = APP) => new MessageEvent('message', { data, origin });

const Title = () => <h1>{useSiteContent().home?.title.es ?? 'texto de siempre'}</h1>;

let posted: { message: unknown; origin: string }[] = [];

beforeEach(() => {
  posted = [];
  vi.spyOn(window.parent, 'postMessage').mockImplementation((message: unknown, origin?: unknown) => {
    posted.push({ message, origin: String(origin) });
  });
  vi.stubGlobal('fetch', vi.fn());
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  preview.on = true;
  preview.origin = APP;
  document.body.innerHTML = '';
});

describe('quién puede mandar el borrador', () => {
  it('solo RoelcApp (localhost únicamente en desarrollo)', () => {
    expect(isEditorOrigin('https://app.roelca.com', false)).toBe(true);
    expect(isEditorOrigin('https://app.roelca.com.evil.com', false)).toBe(false);
    expect(isEditorOrigin('http://localhost:5173', false)).toBe(false);
    expect(isEditorOrigin('http://localhost:5173', true)).toBe(true);
  });

  it('un mensaje de otra dirección, o con otra forma, se ignora', () => {
    expect(readEditorMessage(fromApp({ fuente: 'roelca-app', tipo: 'ir', apartado: 'servicio' }), APP)).toEqual({
      fuente: 'roelca-app',
      tipo: 'ir',
      apartado: 'servicio',
    });
    expect(readEditorMessage(fromApp({ fuente: 'roelca-app', tipo: 'ir', apartado: 'servicio' }, 'https://otra.com'), APP)).toBeNull();
    expect(readEditorMessage(fromApp({ fuente: 'roelca-app', tipo: 'borrar' }), APP)).toBeNull();
    expect(readEditorMessage(fromApp({ fuente: 'roelca-app', tipo: 'ir', apartado: 'servicio' }), null)).toBeNull();
  });
});

describe('vista previa dentro de RoelcApp', () => {
  it('no lee lo publicado: avisa que está lista y pinta el borrador que manda la app', () => {
    render(
      <SiteContentProvider>
        <Title />
      </SiteContentProvider>,
    );
    expect(fetch).not.toHaveBeenCalled();
    expect(posted).toEqual([{ message: { fuente: 'roelca-web', tipo: 'lista' }, origin: APP }]);

    const contenido = {
      inicio: {
        titulo: { es: 'Borrador del Admin', en: '' },
        lema: { es: '', en: '' },
        fundada: { es: '', en: '' },
        boton: { es: 'Cotizar', en: '' },
      },
    };
    act(() => window.dispatchEvent(fromApp({ fuente: 'roelca-app', tipo: 'contenido', contenido }, 'https://otra.com')));
    expect(screen.getByRole('heading').textContent).toBe('texto de siempre');
    act(() => window.dispatchEvent(fromApp({ fuente: 'roelca-app', tipo: 'contenido', contenido })));
    expect(screen.getByRole('heading').textContent).toBe('Borrador del Admin');
  });

  it('un ✏️ en cada apartado que está en la página; al tocarlo avisa a la app y se marca', () => {
    document.body.innerHTML = '<section id="inicio"></section><section id="faq"></section><footer class="site-footer"></footer>';
    render(<EditPencils />);
    expect(screen.getAllByRole('button').map((button) => button.getAttribute('aria-label'))).toEqual([
      'Editar Inicio',
      'Editar Preguntas frecuentes',
      'Editar Pie de página',
    ]);
    expect(document.body.classList.contains('vista-previa')).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Editar Preguntas frecuentes' }));
    expect(posted).toEqual([{ message: { fuente: 'roelca-web', tipo: 'editar', apartado: 'preguntas' }, origin: APP }]);
    expect(document.getElementById('faq')?.hasAttribute('data-editando')).toBe(true);

    act(() => window.dispatchEvent(fromApp({ fuente: 'roelca-app', tipo: 'activo', apartado: 'inicio' })));
    expect(document.getElementById('faq')?.hasAttribute('data-editando')).toBe(false);
    expect(document.getElementById('inicio')?.hasAttribute('data-editando')).toBe(true);
  });

  it('fuera de RoelcApp (sin dirección permitida) no le habla a nadie', () => {
    preview.origin = null;
    document.body.innerHTML = '<section id="inicio"></section>';
    render(<EditPencils />);
    fireEvent.click(screen.getByRole('button', { name: 'Editar Inicio' }));
    expect(posted).toEqual([]);
  });
});
