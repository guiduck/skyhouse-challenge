export type AssessmentPart = "part-1" | "part-2" | "part-3" | "part-4" | "final";

export type DialogueBeat = {
  speaker: string;
  text: string;
};

export type AssessmentChapter = {
  id: string;
  title: string;
  assessmentPart: AssessmentPart;
  summary: string;
  dialogue: DialogueBeat[];
  artifactLabel: string;
  artifactStatus: "placeholder" | "ready";
  artifactKind?: "campaign-dashboard" | "campaign-insights" | "bug-hunt" | "system-design" | "thank-you";
  validationLabel: string;
};
