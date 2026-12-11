import { describe, expect, test } from "vitest";
import { calculate, CalcError, formatResult } from "@/lib/calc";

describe("Taschenrechner", () => {
  test.each([
    ["1+2*3", 7],
    ["(1+2)*3", 9],
    ["2^3^2", 512],
    ["-2^2", -4],
    ["(-2)^2", 4],
    ["2²", 4],
    ["3,5 × 2", 7],
    ["10 ÷ 4", 2.5],
    ["7 − 9", -2],
    ["√(16)", 4],
    ["√16", 4],
    ["2π", 2 * Math.PI],
    ["2(3+1)", 8],
    ["50%", 0.5],
    ["230/0,8", 287.5],
    ["√(287,5²-230²)", 172.5],
    ["ln(e)", 1],
    ["lg(1000)", 3],
    ["ln 8 / ln 2", 3],
    ["e^(ln 5)", 5],
    ["5!", 120],
    ["(1+2", 3],
    ["1,05^10", 1.05 ** 10],
  ])("%s = %s", (input, expected) => {
    expect(calculate(input)).toBeCloseTo(expected, 9);
  });

  test("Winkel in Grad und Bogenmaß", () => {
    expect(calculate("sin(30)")).toBeCloseTo(0.5, 12);
    expect(calculate("cos 60")).toBeCloseTo(0.5, 12);
    expect(calculate("sin(180)")).toBe(0);
    expect(calculate("cos⁻¹(0,8)")).toBeCloseTo(36.8699, 4);
    expect(calculate("arccos(0,8)")).toBeCloseTo(36.8699, 4);
    expect(calculate("sin(π/2)", { mode: "rad" })).toBeCloseTo(1, 12);
    expect(calculate("tan(36,87)")).toBeCloseTo(0.75, 3);
    // Leistungsdreieck: Q = S · sin(φ) mit φ aus cos φ = 0,8
    expect(calculate("287,5*sin(cos⁻¹(0,8))")).toBeCloseTo(172.5, 9);
  });

  test("Ans", () => {
    expect(calculate("Ans*2", { ans: 21 })).toBe(42);
    expect(() => calculate("Ans")).toThrow(CalcError);
  });

  test.each(["1/0", "√(-4)", "ln(0)", "cos⁻¹(2)", "1+", "2)", "abc", "tan(90)", "#"])("Fehler bei %s", (input) => {
    expect(() => calculate(input)).toThrow(CalcError);
  });

  test("Anzeige", () => {
    expect(formatResult(287.5)).toBe("287,5");
    expect(formatResult(1 / 3)).toBe("0,3333333333");
    expect(formatResult(5.217391304347826)).toBe("5,217391304");
    expect(formatResult(1e12)).toBe("1·10^12");
    expect(formatResult(0.000000123)).toBe("1,23·10^-7");
    expect(formatResult(-2)).toBe("-2");
  });
});
