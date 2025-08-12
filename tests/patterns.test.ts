import { describe, it, expect } from "vitest";

// Tiny smoke tests to ensure config and basic math won't regress
function rMultiple(entry: number, stop: number, target: number){
  const risk = Math.abs(entry - stop);
  return risk ? Math.abs(target - entry)/risk : 0;
}

describe("risk math", ()=>{
  it("computes R multiple", ()=>{
    expect(rMultiple(100, 95, 105)).toBe(1);
    expect(rMultiple(100, 90, 120)).toBe(2);
  });
});