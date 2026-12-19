import { toHex } from "@/data/registerData";
import type { RegisterState } from "@/hooks/useRegisterState";

const FIELDS = [
  { name: "CL1", register: "SR7", shift: 0, unit: "°C" },
  { name: "CL2", register: "SR7", shift: 12, unit: "°C" },
  { name: "CL3", register: "SR8", shift: 0, unit: "°C" },
  { name: "CL4", register: "SR8", shift: 12, unit: "°C" },
  { name: "CL5", register: "SR9", shift: 0, unit: "°C" },
  { name: "CL6", register: "SR9", shift: 12, unit: "°C" },
  { name: "VSREG", register: "SR10", shift: 12, unit: "V" },
  { name: "VS", register: "SR11", shift: 12, unit: "V" },
  { name: "VWU", register: "SR11", shift: 0, unit: "V" },
] as const;

export function adcToTemperature(code: number): number {
  return 350 - 0.488 * code;
}

export function adcToVoltage(code: number): number {
  return code * 22 / 1023;
}

export function getAdcMeasurements(state: RegisterState) {
  return FIELDS.map((field) => {
    const input = state.inputs[field.register];
    const hasInput = input && Object.values(input).some((value) => value.trim() !== "");
    const code = hasInput ? (state.getCombinedValue(field.register) >>> field.shift) & 0x3FF : null;
    const value = code === null ? null : field.unit === "°C" ? adcToTemperature(code) : adcToVoltage(code);
    return {
      ...field,
      code,
      hex: code === null ? "—" : `0x${toHex(code, 3)}`,
      displayValue: value === null ? "—" : `${value.toFixed(3)} ${field.unit}`,
    };
  });
}