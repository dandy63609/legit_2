import { calculatePohonKarierResult } from "@/lib/scoring";

/** The answer set from the scoring test, so the sample report is a real engine result. */
const SAMPLE_ANSWERS = "BADBBDCADDBABCBDABDCBACBBCDCCBBDDBCDADACDCCAC";

export const SAMPLE_RESULT = calculatePohonKarierResult(SAMPLE_ANSWERS, "sample");
