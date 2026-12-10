import { describe, expect, test } from "vitest";
import { evaluate, parse, ParseError, toTex } from "@/lib/math/expr";

const val = (s: string, x?: number) => evaluate(parse(s), x === undefined ? {} : { x, t: x });

describe("Formel-Parser", () => {
  test.each([
    ["2^-3", 0.125],
    ["1/8", 0.125],
    ["0,5", 0.5],
    ["12,6", 12.6],
    ["100 000", 100000],
    ["3 · 4", 12],
    ["3×4", 12],
    ["8:2", 4],
    ["-2^2", -4],
    ["(-2)^2", 4],
    ["2^3^2", 512],
    ["10⁻³", 0.001],
    ["5²", 25],
    ["sqrt(16)", 4],
    ["√16", 4],
    ["√(9)+1", 4],
    ["∛27", 3],
    ["root(3; 8)", 2],
    ["27^(1/3)", 3],
    ["(-8)^(1/3)", -2],
    ["ln(e)", 1],
    ["ln e^2", 2],
    ["log(1000)", 3],
    ["lg(100)", 2],
    ["log_2(8)", 3],
    ["log2(8)", 3],
    ["log_{3}(81)", 4],
    ["log_3 9", 2],
    ["ln(5)/ln(2)", Math.log(5) / Math.log(2)],
    ["2e", 2 * Math.E],
    ["2π", 2 * Math.PI],
    ["|-3|", 3],
    ["x = 4", 4],
    ["x ≈ 1,5", 1.5],
    ["L = 3", 3],
    ["3716,13", 3716.13],
    ["exp(0)", 1],
    ["−2", -2],
  ])("%s = %d", (input, expected) => {
    expect(val(input)).toBeCloseTo(expected, 9);
  });

  test.each([
    ["2*3^x", 2, 18],
    ["2·3^x", 0, 2],
    ["f(x) = 3e^(2x)", 0.5, 3 * Math.E],
    ["2x+1", 3, 7],
    ["x^2", -3, 9],
    ["-x^2", 3, -9],
    ["e^-x", 1, 1 / Math.E],
    ["2^(x+1)-3", 1, 1],
    ["6500*0,94^t", 2, 6500 * 0.94 ** 2],
    ["K(t) = 5000·1,02^t", 5, 5000 * 1.02 ** 5],
    ["0,5x", 4, 2],
    ["3(x+1)", 1, 6],
    ["(x+1)(x-1)", 3, 8],
    ["ex", 2, 2 * Math.E],
    ["2^x·3", 2, 12],
    ["lnx", Math.E, 1],
  ])("%s an der Stelle %d = %d", (input, x, expected) => {
    expect(val(input, x)).toBeCloseTo(expected, 9);
  });

  test.each(["", "2+", "(2+3", "2+3)", "2 $ 3", "foo(2)", "root(8)", "*3"])("ungültig: %s", (input) => {
    expect(() => parse(input)).toThrow(ParseError);
  });

  test("Variable in Zahlenantwort fällt auf", () => {
    expect(() => evaluate(parse("2x"))).toThrow(ParseError);
  });

  test("Vorschau als LaTeX", () => {
    expect(toTex(parse("2*3^x"))).toBe("2 \\cdot 3^{x}");
    expect(toTex(parse("1/8"))).toBe("\\frac{1}{8}");
    expect(toTex(parse("log_2(8)"))).toBe("\\log_{2}\\left(8\\right)");
    expect(toTex(parse("0,5^x"))).toBe("0{,}5^{x}");
  });
});
