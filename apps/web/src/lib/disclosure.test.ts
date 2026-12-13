import { expect, test } from "bun:test";
import { disclose } from "@/lib/disclosure";

interface Node {
  children?: Node[];
  name: string;
}

const tree: Node[] = [
  {
    name: "Dev",
    children: [
      { name: "Convex", children: [{ name: "Docs" }] },
      { name: "Tools" },
    ],
  },
  { name: "Reading", children: [{ name: "Essay" }] },
  { name: "MDN" },
];

function rows(open: string[]) {
  return disclose(tree, (node) =>
    open.includes(node.name) ? node.children : undefined
  ).map(({ item, depth }) => `${depth}:${item.name}`);
}

test("shows only the top rows while every folder is closed", () => {
  expect(rows([])).toEqual(["0:Dev", "0:Reading", "0:MDN"]);
});

test("puts an open folder's children right under it, one level in", () => {
  expect(rows(["Dev", "Convex"])).toEqual([
    "0:Dev",
    "1:Convex",
    "2:Docs",
    "1:Tools",
    "0:Reading",
    "0:MDN",
  ]);
});

test("hides the children of an open folder inside a closed one", () => {
  expect(rows(["Convex", "Reading"])).toEqual([
    "0:Dev",
    "0:Reading",
    "1:Essay",
    "0:MDN",
  ]);
});
