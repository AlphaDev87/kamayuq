import type { NumberFormat } from './formatter.js';

export type NumberCellFormat = {
  type: NumberFormat;
  label: string;
  symbol: string; // New property for symbol
};

export const numberFormats: NumberCellFormat[] = [
  { type: 'number', label: 'Number', symbol: '#' },
  { type: 'numberWithCommas', label: 'Number With Commas', symbol: '#' },
  { type: 'percent', label: 'Percent', symbol: '%' },
  // kamayuq: Latin American currencies first
  { type: 'currencyARS', label: 'Argentine Peso', symbol: '$' },
  { type: 'currencyUSD', label: 'US Dollar', symbol: '$' },
  { type: 'currencyEUR', label: 'Euro', symbol: '€' },
  { type: 'currencyBRL', label: 'Brazilian Real', symbol: 'R$' },
  { type: 'currencyCLP', label: 'Chilean Peso', symbol: '$' },
  { type: 'currencyUYU', label: 'Uruguayan Peso', symbol: '$' },
  { type: 'currencyMXN', label: 'Mexican Peso', symbol: '$' },
  { type: 'currencyCOP', label: 'Colombian Peso', symbol: '$' },
  { type: 'currencyPEN', label: 'Peruvian Sol', symbol: 'S/' },
  { type: 'currencyGBP', label: 'British Pound', symbol: '£' },
  { type: 'currencyYen', label: 'Japanese Yen', symbol: '¥' },
  { type: 'currencyCNY', label: 'Chinese Yuan', symbol: '¥' },
  { type: 'currencyINR', label: 'Indian Rupee', symbol: '₹' },
];
