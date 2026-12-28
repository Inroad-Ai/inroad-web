import { describe, expect, it } from "vitest";

import { applyAskEvent, askErrorMessage, emptyLiveAnswer } from "./live";
import { historyMessages } from "./history";
import {
  barSpan,
  chartRows,
  diagramSteps,
  diagramText,
  formatFigure,
  readVisual,
  type AskDiagram,
} from "./visuals";

const TABLE = {
  kind: "table",
  title: "Tills",
  columns: ["Name", "Cost"],
  rows: [
    ["Kestrel", 39],
    ["Corner", null],
  ],
  source: "tills.txt",
  note: "",
  checked: true,
};
const CHART = {
  kind: "chart",
  chart: "bar",
  title: "Sales",
  labels: ["Jan", "Feb"],
  series: [{ name: "Amount", values: [1200, null] }],
  unit: "$",
  source: "sales.csv",
  note: "",
  checked: false,
};
const DIAGRAM = {
  kind: "diagram",
  layout: "flow",
  title: "Steps",
  boxes: [
    { id: "a", label: "Apply", when: "" },
    { id: "b", label: "Interview", when: "" },
  ],
  arrows: [{ start: "a", end: "b", label: "2 weeks" }],
  source: "guide.docx",
};

describe("readVisual", () => {
  it("takes the three kinds as they are sent", () => {
    for (const block of [TABLE, CHART, DIAGRAM]) expect(readVisual(block)).toEqual(block);
  });

  it("skips one that does not hold together instead of breaking the chat", () => {
    const bad = [
      { ...TABLE, rows: [["only one"]] },
      { ...TABLE, columns: [] },
      { ...CHART, chart: "radar" },
      { ...CHART, series: [{ name: "Amount", values: [1] }] },
      { ...CHART, series: [{ name: "Amount", values: ["1", "2"] }] },
      { ...DIAGRAM, arrows: [{ start: "a", end: "gone", label: "" }] },
      { ...DIAGRAM, boxes: "a" },
      { kind: "video" },
      null,
    ];
    for (const block of bad) expect(readVisual(block)).toBeNull();
  });
});

describe("Ask's pictures", () => {
  it("show live and again when the chat is reopened", () => {
    const event = { type: "block", block: CHART };
    expect(applyAskEvent(emptyLiveAnswer(), event).blocks).toEqual([CHART]);
    const [, answer] = historyMessages([
      { role: "user", text: "Chart it", files: ["sales.csv"] },
      { role: "assistant", text: "Below.", cards: [event] },
    ]);
    expect(answer.answer?.blocks).toEqual([{ kind: "text", text: "Below." }, CHART]);
  });

  it("a reopened message still names its files", () => {
    const [asked, plain] = historyMessages([
      { role: "user", text: "Chart it", files: ["sales.csv"] },
      { role: "user", text: "Thanks", files: [] },
    ]);
    expect(asked.files).toEqual(["sales.csv"]);
    expect(plain.files).toBeUndefined();
  });

  it("says what to do about a file problem", () => {
    expect(askErrorMessage("ask_file_not_found")).toMatch(/Attach it again/);
    expect(askErrorMessage("too_many_files")).toMatch(/new question/);
  });
});

describe("chartRows", () => {
  it("gives each label a row, with a key per series that no name can break", () => {
    const series = [
      { name: "a.b", values: [1, null] },
      { name: "a.b", values: [3, 4] },
    ];
    expect(chartRows({ labels: ["Jan", "Jan"], series })).toEqual([
      { at: 0, label: "Jan", s0: 1, s1: 3 },
      { at: 1, label: "Jan", s0: null, s1: 4 },
    ]);
  });
});

describe("barSpan", () => {
  it("draws from zero, to the left for a loss", () => {
    expect(barSpan(5, [10, 5])).toEqual({ start: 0, size: 0.5 });
    expect(barSpan(-5, [15, -5])).toEqual({ start: 0, size: 0.25 });
    expect(barSpan(15, [15, -5])).toEqual({ start: 0.25, size: 0.75 });
    expect(barSpan(0, [0, 0])).toEqual({ start: 0, size: 0 });
  });
});

describe("formatFigure", () => {
  it("groups thousands and puts a currency sign first", () => {
    expect(formatFigure(15500.5, "$")).toBe("$15,500.5");
    expect(formatFigure(-1200, "£")).toBe("-£1,200");
    expect(formatFigure(12, "%")).toBe("12%");
    expect(formatFigure(12, "companies")).toBe("12");
  });
});

describe("diagramText", () => {
  it("names boxes itself, so nothing the model wrote is read as drawing code", () => {
    const hostile: AskDiagram = {
      ...(DIAGRAM as AskDiagram),
      boxes: [
        { id: "end; click a call x()", label: 'A"] --> evil["<script>', when: "" },
        { id: "b", label: "%%{init: {}}%%\nB `c` #35; é", when: "" },
      ],
      arrows: [{ start: "end; click a call x()", end: "b", label: '|"x"|' }],
    };
    const lines = diagramText(hostile).split("\n");
    expect(lines).toHaveLength(4);
    expect(lines[0]).toBe("flowchart TB");
    expect(lines[1]).toMatch(/^n0\["A#34;#93; #45;#45;#62; evil#91;#34;#60;script#62;"\]$/);
    expect(lines[2]).toMatch(/^n1\["[A-Za-z0-9 é#;]+"\]$/);
    expect(lines[3]).toMatch(/^n0 -->\|"[A-Za-z0-9 #;]+"\| n1$/);
  });

  it("draws a mind map sideways from its middle", () => {
    expect(diagramText({ ...(DIAGRAM as AskDiagram), layout: "mindmap" })).toMatch(/^flowchart LR/);
  });
});

describe("diagramSteps", () => {
  it("says in words what the picture shows", () => {
    expect(diagramSteps(DIAGRAM as AskDiagram)).toEqual(["Apply leads to Interview (2 weeks)"]);
  });

  it("names a box no arrow touches", () => {
    const loose = { ...DIAGRAM, boxes: [...DIAGRAM.boxes, { id: "c", label: "Rest", when: "" }] };
    expect(diagramSteps(loose as AskDiagram)).toContain("Rest");
  });
});
