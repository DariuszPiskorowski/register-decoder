import { REGISTERS } from "@/data/registerData";
import type { RegisterState } from "@/hooks/useRegisterState";
import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ByteInputViewProps {
  state: RegisterState;
}

export function ByteInputView({ state }: ByteInputViewProps) {
  const [reversed, setReversed] = useState(false);
  const byteFields = reversed ? ["high", "mid", "low"] as const : ["low", "mid", "high"] as const;
  const byteLabels = { low: "Byte L / GSB", mid: "Byte M", high: "Byte H" };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground space-y-1">
        <p>Enter GUI bytes separately: Low / Mid / High. The app auto-builds the full HEX as High-Mid-Low.</p>
        <p>Accepted byte formats: <span className="font-mono text-foreground">0C</span> / <span className="font-mono text-foreground">0x0C</span> / <span className="font-mono text-foreground">0Ch</span>. GSB uses only Byte L/GSB.</p>
      </div>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-pressed={reversed}
          onClick={() => setReversed((previous) => !previous)}
        >
          <ArrowLeftRight className="h-4 w-4" />
          {reversed ? "Byte order: H M L" : "Byte order: L M H"}
        </Button>
        <button
          onClick={state.clearAll}
          className="rounded-md bg-destructive px-3 py-1.5 text-xs font-medium text-destructive-foreground transition-colors hover:opacity-90"
        >
          Clear All
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-primary/10">
              <th className="px-3 py-2 text-left font-semibold text-foreground">Register</th>
              <th className="px-3 py-2 text-left font-semibold text-foreground">Datasheet</th>
              <th className="px-3 py-2 text-left font-semibold text-foreground">GUI view</th>
              {byteFields.map((field) => (
                <th key={field} className="px-3 py-2 text-center font-semibold text-foreground">{byteLabels[field]}</th>
              ))}
              <th className="px-3 py-2 text-center font-semibold text-foreground">Combined HEX</th>
              <th className="px-3 py-2 text-left font-semibold text-foreground">Notes</th>
            </tr>
          </thead>
          <tbody>
            {REGISTERS.map((reg, idx) => (
              <motion.tr
                key={reg.key}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.03, duration: 0.3 }}
                className="border-b border-border hover:bg-accent/50 transition-colors"
              >
                <td className="px-3 py-2 font-mono font-semibold text-primary">{reg.key}</td>
                <td className="px-3 py-2 font-mono text-muted-foreground">{reg.datasheet}</td>
                <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{reg.guiView}</td>
                {byteFields.map((field) => (
                  <td key={field} className="px-3 py-2">
                    {field === "low" || reg.hasMiddleHigh ? (
                      <input
                        type="text"
                        aria-label={`${reg.key} ${byteLabels[field]}`}
                        maxLength={4}
                        value={state.inputs[reg.key]?.[field] || ""}
                        onChange={(e) => state.setByteInput(reg.key, field, e.target.value)}
                        placeholder="00"
                        className="w-16 rounded border border-input bg-background px-2 py-1 text-center font-mono text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                ))}
                <td className="px-3 py-2 text-center">
                  <span className="rounded bg-primary/10 px-2 py-1 font-mono text-sm font-semibold text-primary">
                    0x{state.getCombinedHex(reg.key)}
                  </span>
                </td>
                <td className="px-3 py-2 text-xs text-muted-foreground">{reg.notes}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-lg border border-border bg-card p-3 text-xs text-muted-foreground">
        <strong>Quick rule:</strong> If GUI shows Low=AA, Mid=BB, High=CC, the Combined HEX becomes CCBBAA.
      </div>
    </div>
  );
}
