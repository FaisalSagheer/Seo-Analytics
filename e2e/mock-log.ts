import { readFileSync } from "node:fs";
import { MOCK_LOG } from "./env";

export type MockedRequest = { method: string; url: string; body: string; status: number; at: number };

/** The requests the Google/Gemini mock has answered so far in this run. */
export function mockedRequests(): MockedRequest[] {
  return readFileSync(MOCK_LOG, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line) as MockedRequest);
}

/** Requests whose URL matches and whose body contains the given text (each test looks for a value only it uses). */
export function findRequests(urlPart: string | RegExp, bodyContains?: string) {
  return mockedRequests().filter(
    (r) => (typeof urlPart === "string" ? r.url.includes(urlPart) : urlPart.test(r.url)) && (bodyContains === undefined || r.body.includes(bodyContains)),
  );
}
