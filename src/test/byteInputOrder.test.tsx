import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ByteInputView } from "@/components/ByteInputView";
import { useRegisterState } from "@/hooks/useRegisterState";

function Form() {
  return <ByteInputView state={useRegisterState()} />;
}

describe("Byte Input display order", () => {
  it("toggles L M H and H M L without changing byte values or calculation", () => {
    render(<Form />);
    const low = screen.getByRole("textbox", { name: "SR1 Byte L / GSB" });
    const row = low.closest("tr")!;
    const fields = () => within(row).getAllByRole("textbox").map((input) => input.getAttribute("aria-label"));
    fireEvent.change(low, { target: { value: "AA" } });
    fireEvent.change(screen.getByRole("textbox", { name: "SR1 Byte M" }), { target: { value: "BB" } });
    fireEvent.change(screen.getByRole("textbox", { name: "SR1 Byte H" }), { target: { value: "CC" } });
    fireEvent.change(screen.getByRole("textbox", { name: "GSB Byte L / GSB" }), { target: { value: "08" } });
    expect(fields()).toEqual(["SR1 Byte L / GSB", "SR1 Byte M", "SR1 Byte H"]);
    fireEvent.click(screen.getByRole("button", { name: "Byte order: L M H" }));
    expect(fields()).toEqual(["SR1 Byte H", "SR1 Byte M", "SR1 Byte L / GSB"]);
    expect(low).toHaveValue("AA");
    expect(within(row).getByText("0xCCBBAA", { exact: true })).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "SR1 Byte H" }), { target: { value: "DD" } });
    expect(within(row).getByText("0xDDBBAA", { exact: true })).toBeInTheDocument();
    const gsb = screen.getByRole("textbox", { name: "GSB Byte L / GSB" });
    expect(gsb).toHaveValue("08");
    expect(within(gsb.closest("tr")!).getAllByRole("textbox")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Byte order: H M L" }));
    expect(fields()).toEqual(["SR1 Byte L / GSB", "SR1 Byte M", "SR1 Byte H"]);
    expect(within(row).getByText("0xDDBBAA", { exact: true })).toBeInTheDocument();
    expect(gsb).toHaveValue("08");
  });
});