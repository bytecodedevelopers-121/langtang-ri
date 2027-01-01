import { z } from "zod";

const format = (value: number | bigint) => value.toLocaleString("en-US");

/** Plain words for limits that have no message of their own. A message in the schema always wins. */
z.config({
  customError: (issue) => {
    if (issue.code === "too_big") {
      const limit = format(issue.maximum as number | bigint);
      if (issue.origin === "string") return `Use at most ${limit} characters`;
      if (issue.origin === "array") return `Use at most ${limit}`;
      if (issue.origin === "number" || issue.origin === "int") return `Must be ${limit} or less`;
    }
    if (issue.code === "too_small") {
      const limit = format(issue.minimum as number | bigint);
      if (issue.origin === "string") return issue.minimum === 1 ? "Please fill this in" : `Use at least ${limit} characters`;
      if (issue.origin === "array") return `Choose at least ${limit}`;
      if (issue.origin === "number" || issue.origin === "int") return issue.inclusive ? `Must be ${limit} or more` : `Must be more than ${limit}`;
    }
    return undefined;
  },
});
