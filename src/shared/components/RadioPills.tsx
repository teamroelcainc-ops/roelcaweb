import type { UseFormRegisterReturn } from 'react-hook-form';
import './RadioPills.css';

export type RadioPillOption = {
  value: string;
  label: string;
};

type RadioPillsProps = {
  legend: string;
  options: readonly RadioPillOption[];
  /** Lo que devuelve `register('campo')` de React Hook Form. */
  registration: UseFormRegisterReturn;
};

/**
 * Opciones excluyentes de un formulario, como etiquetas redondas sobre fondo claro. Por dentro son
 * botones de opción nativos: funcionan con teclado y lectores de pantalla.
 */
const RadioPills = ({ legend, options, registration }: RadioPillsProps) => (
  <fieldset className="radio-pills">
    <legend>{legend}</legend>
    {options.map((option) => (
      <label className="radio-pills__option" key={option.value}>
        <input type="radio" value={option.value} {...registration} />
        <span>{option.label}</span>
      </label>
    ))}
  </fieldset>
);

export default RadioPills;
