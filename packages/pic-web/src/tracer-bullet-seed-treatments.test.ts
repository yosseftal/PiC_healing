import { expect, it } from "vitest";
import { TRACER_BULLET_SEED_TREATMENTS } from "pic-engine";

const expectedTreatments = [
  { id: "2c6e77bd-61db-4898-8612-84e976587ff7", title: "Settling the Nervous System" },
  { id: "c818490b-10ed-46c2-9890-1f35d34f4e25", title: "Grounding Through the Feet" },
  { id: "92be9fb3-7092-4a78-9fa2-4aee9ba34bc6", title: "Loosening the Shoulders and Neck" },
] as const;

it("keeps canonical tracer-bullet treatment ids and titles stable without a database", () => {
  expect(TRACER_BULLET_SEED_TREATMENTS).toEqual(expectedTreatments);
});
