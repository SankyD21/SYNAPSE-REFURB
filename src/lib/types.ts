export type TestType = "functional" | "boundary" | "failure" | "timing";
export type Verdict = "PASS" | "FAIL" | "Not Evaluated";

export interface TestCase {
  id: string;
  description: string;
  test_type: TestType;
  input_conditions: string;
  expected_result: string;
  verdict: Verdict;
  reasoning: string;
}

export type BannerStatus = "fail" | "pass" | "test-only";
