import { useId } from 'react';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { COUNTRY_LABELS } from '../optionLabels';
import { COUNTRIES } from '../types';
import type { Country, Place } from '../types';
import { citiesOfState, lookupZip, statesOfCountry } from '../utils/zipLookup';
import './PlaceFields.css';

type PlaceFieldsProps = {
  legend: string;
  place: Place;
  onChange: (place: Place) => void;
};

const TEXT = {
  country: { es: 'País', en: 'Country' },
  zipMexico: { es: 'C.P.', en: 'ZIP / C.P.' },
  zipUnitedStates: { es: 'ZIP Code', en: 'ZIP Code' },
  zipPlaceholder: { es: '5 dígitos', en: '5 digits' },
  state: { es: 'Estado', en: 'State' },
  selectState: { es: 'Selecciona un estado', en: 'Select a state' },
  city: { es: 'Ciudad', en: 'City' },
  cityPlaceholder: { es: 'Elige o escribe la ciudad', en: 'Choose or type the city' },
} satisfies Record<string, BilingualText>;

const isCountry = (value: string): value is Country => COUNTRIES.some((country) => country === value);

/** Origen o destino de un flete: país, código postal (que llena estado y ciudad), estado y ciudad. */
const PlaceFields = ({ legend, place, onChange }: PlaceFieldsProps) => {
  const { t } = useLanguage();
  const cityListId = useId();

  const states = statesOfCountry(place.country);
  const suggestedCities = citiesOfState(place.country, place.state);
  const zipLabel = place.country === 'unitedStates' ? TEXT.zipUnitedStates : TEXT.zipMexico;

  const changeCountry = (value: string) => {
    if (!isCountry(value)) return;
    const match = lookupZip(value, place.zip);
    onChange({ country: value, zip: place.zip, state: match?.state ?? '', city: match?.city ?? '' });
  };

  const changeZip = (zip: string) => {
    const match = lookupZip(place.country, zip);
    onChange(match ? { ...place, zip, state: match.state, city: match.city ?? place.city } : { ...place, zip });
  };

  return (
    <fieldset className="place-fields">
      <legend>{legend}</legend>

      <div className="form-row">
        <label className="field">
          {t(TEXT.country)}
          <select onChange={(event) => changeCountry(event.target.value)} required value={place.country}>
            {COUNTRIES.map((country) => (
              <option key={country} value={country}>
                {t(COUNTRY_LABELS[country])}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          {t(zipLabel)}
          <input
            autoComplete="postal-code"
            inputMode="numeric"
            maxLength={10}
            onChange={(event) => changeZip(event.target.value)}
            placeholder={t(TEXT.zipPlaceholder)}
            required
            value={place.zip}
          />
        </label>
      </div>

      <div className="form-row">
        <label className="field">
          {t(TEXT.state)}
          <select onChange={(event) => onChange({ ...place, state: event.target.value, city: '' })} required value={place.state}>
            <option value="">{t(TEXT.selectState)}</option>
            {states.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          {t(TEXT.city)}
          <input
            autoComplete="off"
            list={cityListId}
            onChange={(event) => onChange({ ...place, city: event.target.value })}
            placeholder={t(TEXT.cityPlaceholder)}
            required
            value={place.city}
          />
          <datalist id={cityListId}>
            {suggestedCities.map((city) => (
              <option key={city} value={city} />
            ))}
          </datalist>
        </label>
      </div>
    </fieldset>
  );
};

export default PlaceFields;
