import { describe, expect, it } from "vitest";
import { landingServices } from "./services";

describe("landing service availability", () => {
  it.each(["Mudanças", "Manutenção", "Mão de obra"])("makes %s available alongside the existing services", (name) => {
    expect(landingServices.find((service) => service.name === name)?.available).toBe(true);
  });
});