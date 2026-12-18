// English for every Spanish string the seed produces. The seed records most of it next to the Spanish
// with tr(); what is left here are templates for text that carries numbers or names.
import { EN } from '@leonida/seed/en';

export const exact = { ...EN };

// Templates: {a}, {b} hold values that are themselves passed through the catalog.
export const templates = [
  ['Lucia ha pasado {a} horas en lancha, más que Jason en auto deportivo.', 'Lucia has spent {a} hours on boats, more than Jason in sports cars.'],
  ['Tu caimán más cercano: a {a} metros, en {b}.', 'Your closest gator: {a} meters away, in {b}.'],
  ['Le has dado de comer a Dolores {a} veces.', "You've fed Dolores {a} times."],
  ['Garaje {a}', 'Garage {a}'],
];
