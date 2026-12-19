import type { RegisterState } from "@/hooks/useRegisterState";
import { getAdcMeasurements } from "@/lib/adcMeasurements";

export function AdcMeasurementsView({ state }: { state: RegisterState }) {
  return (
    <section aria-label="Temperature and voltage conversions" className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="bg-primary/10 px-4 py-3">
        <h2 className="font-semibold text-foreground">Temperature & voltage</h2>
        <p className="mt-1 text-xs text-muted-foreground">T [°C] = 350 − 0.488 × ADC code · V = ADC code × 22 / 1023</p>
        <p className="mt-1 text-xs text-muted-foreground">10-bit ADC fields from SR7–SR11. Enter bytes in Byte Input; blank registers show —.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              {["Field", "Register", "Bits", "ADC HEX", "ADC decimal", "Converted value"].map((label) => (
                <th key={label} className="px-4 py-2 text-left font-semibold">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {getAdcMeasurements(state).map((measurement) => (
              <tr key={measurement.name} className="border-b border-border last:border-0" data-testid={`adc-${measurement.name}`}>
                <td className="px-4 py-2 font-mono font-semibold text-primary">{measurement.name}</td>
                <td className="px-4 py-2 font-mono">{measurement.register}</td>
                <td className="px-4 py-2 font-mono text-muted-foreground">{measurement.shift + 9}..{measurement.shift}</td>
                <td className="px-4 py-2 font-mono">{measurement.hex}</td>
                <td className="px-4 py-2 font-mono">{measurement.code ?? "—"}</td>
                <td className="px-4 py-2 font-mono font-semibold whitespace-nowrap">{measurement.displayValue}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}