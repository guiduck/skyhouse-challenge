export type BugFixCard = {
  bugNumber: 1 | 2 | 3 | 4 | 5;
  title: string;
  symptom: string;
  rootCause: string;
  fix: string;
  beforeCode: string;
  afterCode: string;
  validationEvidence: string;
};

export const bugFixes: BugFixCard[] = [
  {
    bugNumber: 1,
    title: "JSON middleware was not invoked",
    symptom: "POST routes could receive an empty body even when reviewers sent valid JSON.",
    rootCause: "`app.use(express.json)` passed the middleware factory instead of calling it.",
    fix: "Call `express.json()` so Express installs the JSON body parser before routes run.",
    beforeCode: "app.use(express.json);",
    afterCode: "app.use(express.json());",
    validationEvidence: "BUG 1 Vitest posts JSON to `/api/campaigns/filter` and receives filtered data."
  },
  {
    bugNumber: 2,
    title: "ROAS formula was reversed",
    symptom: "Profitable campaigns looked weak because the ratio was upside down.",
    rootCause: "The fixture calculated `spend / revenue` instead of the assessment formula.",
    fix: "Calculate ROAS as `revenue / spend` and keep the display rounded to two decimals.",
    beforeCode: "const roas = spend / revenue;",
    afterCode: "const roas = revenue / spend;",
    validationEvidence: "BUG 2 Vitest expects 100 spend and 400 revenue to produce ROAS `4.00`."
  },
  {
    bugNumber: 3,
    title: "Raw errors reached the response",
    symptom: "A failed CSV read could expose implementation details to the API caller.",
    rootCause: "The catch block serialized the full `Error` object.",
    fix: "Return a safe message string instead of the raw error object or stack trace.",
    beforeCode: 'res.status(500).json({ success: false, error: err });',
    afterCode: 'res.status(500).json({ success: false, error: message });',
    validationEvidence: "BUG 3 Vitest requests a missing CSV and checks for a string error message."
  },
  {
    bugNumber: 4,
    title: "ROAS filter compared formatted strings",
    symptom: "Threshold filtering could become unreliable when ROAS values were formatted text.",
    rootCause: "`toFixed()` returned `roas` as a string, then the filter compared it directly.",
    fix: "Parse the formatted ROAS value before comparing it with numeric `minRoas`.",
    beforeCode: "campaigns.filter((c) => c.roas >= minRoas);",
    afterCode: "campaigns.filter((c) => parseFloat(c.roas) >= minRoas);",
    validationEvidence: "BUG 4 Vitest keeps both `4.00` and `10.00` campaigns for threshold `4`."
  },
  {
    bugNumber: 5,
    title: "Summary spend concatenated strings",
    symptom: "Total spend could become a joined string instead of a mathematical total.",
    rootCause: "CSV rows keep `spend` as text, and reduce added that string directly.",
    fix: "Parse each spend value with `parseFloat` before adding it to the accumulator.",
    beforeCode: "campaigns.reduce((acc, c) => acc + c.spend, 0);",
    afterCode: "campaigns.reduce((acc, c) => acc + parseFloat(c.spend), 0);",
    validationEvidence: "BUG 5 Vitest expects the numeric total spend to equal `400.5`."
  }
];
