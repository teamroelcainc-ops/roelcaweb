import './PillGroup.css';

export type PillOption<Value extends string> = {
  value: Value;
  label: string;
};

type PillGroupProps<Value extends string> = {
  label: string;
  options: readonly PillOption<Value>[];
  /** null = todavía no elige. */
  value: Value | null;
  onChange: (value: Value) => void;
};

/** Opciones excluyentes como botones redondos (tipo de servicio, carga, remolque…). */
const PillGroup = <Value extends string>({ label, options, value, onChange }: PillGroupProps<Value>) => (
  <fieldset className="pill-group">
    <legend className="pill-group__label">{label}</legend>
    <div className="pill-group__options">
      {options.map((option) => (
        <button
          aria-pressed={option.value === value}
          className={`pill-group__pill${option.value === value ? ' pill-group__pill--selected' : ''}`}
          key={option.value}
          onClick={() => onChange(option.value)}
          type="button"
        >
          {option.label}
        </button>
      ))}
    </div>
  </fieldset>
);

export default PillGroup;
