import React from 'react';

export const DEFAULT_CASH_IN = 50.00;

export const DENOMINATIONS = [
  { label: '200 KM', value: 200 },
  { label: '100 KM', value: 100 },
  { label: '50 KM', value: 50 },
  { label: '20 KM', value: 20 },
  { label: '10 KM', value: 10 },
  { label: '5 KM', value: 5 },
  { label: '2 KM', value: 2 },
  { label: '1 KM', value: 1 },
  { label: '0.50 KM', value: 0.50 },
  { label: '0.20 KM', value: 0.20 },
  { label: '0.10 KM', value: 0.10 },
  { label: '0.05 KM', value: 0.05 },
];

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('bs-BA', {
    style: 'currency',
    currency: 'BAM',
  }).format(amount);
};