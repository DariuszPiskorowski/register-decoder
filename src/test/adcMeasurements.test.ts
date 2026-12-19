import { describe, expect, it } from "vitest";
import { adcToTemperature, adcToVoltage, getAdcMeasurements } from "@/lib/adcMeasurements";
import { combineBytes, parseHexByte } from "@/data/registerData";
import type { RegisterState } from "@/hooks/useRegisterState";

function makeState(values: Record<string, [string, string, string]>): RegisterState {
  const inputs = Object.fromEntries(Object.entries(values).map(([key, [low, mid, high]]) => [key, { low, mid, high }]));
  return {
    inputs,
    getCombinedValue: (key) => {
      const input = inputs[key];
      return input ? combineBytes(parseHexByte(input.low), parseHexByte(input.mid), parseHexByte(input.high)) : 0;
    },
    setByteInput: () => {}, getCombinedHex: () => "", getBitValue: () => 0, clearAll: () => {},
  };
}

describe("ADC conversions", () => {
  it("converts temperature using 350 - 0.488 × ADC code, including negative temperatures", () => {
    expect(adcToTemperature(0)).toBe(350);
    expect(adcToTemperature(0x200)).toBeCloseTo(100.144, 6);
    expect(adcToTemperature(0x3FF)).toBeCloseTo(-149.224, 6);
  });

  it("converts voltage using ADC code × 22 / 1023", () => {
    expect(adcToVoltage(0)).toBe(0);
    expect(adcToVoltage(0x200)).toBeCloseTo(11.010752688, 6);
    expect(adcToVoltage(0x3FF)).toBe(22);
  });

  it("extracts all six temperature fields and ignores reserved bits", () => {
    const rows = getAdcMeasurements(makeState({
      SR7: ["0x00", "0xF2", "0xFF"],
      SR8: ["0Ch", "10", "00"],
      SR9: ["64", "00", "20"],
    }));
    expect(rows.slice(0, 6).map((row) => [row.name, row.code, row.displayValue])).toEqual([
      ["CL1", 512, "100.144 °C"], ["CL2", 1023, "-149.224 °C"],
      ["CL3", 12, "344.144 °C"], ["CL4", 1, "349.512 °C"],
      ["CL5", 100, "301.200 °C"], ["CL6", 512, "100.144 °C"],
    ]);
  });

  it("extracts VSREG and VS from bits 21..12, and VWU from bits 9..0", () => {
    const rows = getAdcMeasurements(makeState({ SR10: ["FF", "FF", "FF"], SR11: ["00", "02", "20"] }));
    expect(rows.slice(6).map((row) => [row.name, row.code, row.displayValue])).toEqual([
      ["VSREG", 1023, "22.000 V"], ["VS", 512, "11.011 V"], ["VWU", 512, "11.011 V"],
    ]);
  });

  it("does not present an empty register as a measured zero ADC code", () => {
    expect(getAdcMeasurements(makeState({ SR7: ["", "", ""] })).every((row) => row.code === null && row.displayValue === "—")).toBe(true);
    expect(getAdcMeasurements(makeState({ SR7: ["00", "00", "00"] }))[0].displayValue).toBe("350.000 °C");
  });
});