// Kenya EV import duty calculator — rates based on KRA guidelines.
// All outputs are estimates. Confirm with KRA (kra.go.ke) and a licensed clearing agent.

export interface CalcInputs {
  fobUsd: number;
  freightPct: number;       // % of FOB; default 10
  exchangeRate: number;     // KES per 1 USD; default 130
  portHandlingKes: number;  // estimate; default 85_000
  transportKes: number;     // estimate; default 80_000
  clearingAgentKes: number; // estimate; default 55_000
}

export interface CalcLine {
  label: string;
  amountKes: number;
  rate?: string;
  note?: string;
}

export interface CalcResult {
  fobKes: number;
  cifUsd: number;
  cifKes: number;
  lines: CalcLine[];
  totalKes: number;
  totalUsd: number;
}

export function calcLandedCost(inputs: CalcInputs): CalcResult {
  const { fobUsd, freightPct, exchangeRate, portHandlingKes, transportKes, clearingAgentKes } = inputs;

  const freightUsd = fobUsd * (freightPct / 100);
  const cifUsd = fobUsd + freightUsd;
  const cifKes = cifUsd * exchangeRate;
  const fobKes = fobUsd * exchangeRate;

  // KRA rates for electric vehicles
  const importDutyKes = 0; // 0% — zero-rated for EVs (Finance Act 2023)
  const exciseDutyKes = cifKes * 0.25; // 25% of CIF
  const rdlKes = cifKes * 0.02; // Railway Development Levy: 2% of CIF
  const idfKes = Math.max(cifKes * 0.035, 5_000); // Import Declaration Fee: 3.5% min KES 5,000
  const kebsKes = cifKes * 0.002; // KEBS Standard Levy: 0.2% of CIF
  const vatBase = cifKes + importDutyKes + exciseDutyKes;
  const vatKes = vatBase * 0.16; // VAT: 16%

  const lines: CalcLine[] = [
    {
      label: 'CIF Value',
      amountKes: cifKes,
      note: `FOB $${fobUsd.toLocaleString()} + ${freightPct}% freight & insurance`,
    },
    {
      label: 'Import Duty',
      amountKes: importDutyKes,
      rate: '0%',
      note: 'Zero-rated for EVs — Finance Act 2023',
    },
    {
      label: 'Excise Duty',
      amountKes: exciseDutyKes,
      rate: '25% of CIF',
    },
    {
      label: 'Railway Development Levy (RDL)',
      amountKes: rdlKes,
      rate: '2% of CIF',
    },
    {
      label: 'Import Declaration Fee (IDF)',
      amountKes: idfKes,
      rate: '3.5% of CIF',
      note: 'Minimum KES 5,000',
    },
    {
      label: 'KEBS Standard Levy',
      amountKes: kebsKes,
      rate: '0.2% of CIF',
    },
    {
      label: 'VAT',
      amountKes: vatKes,
      rate: '16%',
      note: 'Applied on CIF + Import Duty + Excise Duty',
    },
    {
      label: 'Port Handling & Clearance',
      amountKes: portHandlingKes,
      note: 'Estimate — confirm with agent',
    },
    {
      label: 'Transport to Destination',
      amountKes: transportKes,
      note: 'Estimate — varies by distance from Mombasa',
    },
    {
      label: 'Clearing Agent Fee',
      amountKes: clearingAgentKes,
      note: 'Estimate — confirm with your agent',
    },
  ];

  const totalKes = lines.reduce((sum, l) => sum + l.amountKes, 0);
  const totalUsd = totalKes / exchangeRate;

  return { fobKes, cifUsd, cifKes, lines, totalKes, totalUsd };
}

export const DEFAULT_INPUTS: CalcInputs = {
  fobUsd: 0,
  freightPct: 10,
  exchangeRate: 130,
  portHandlingKes: 85_000,
  transportKes: 80_000,
  clearingAgentKes: 55_000,
};
