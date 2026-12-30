import { createProgram } from "./cli/program.js";

const program = createProgram();

program.parseAsync(process.argv).catch((err: unknown) => {
  if (err instanceof Error) {
    console.error(err.message);
  } else if (err !== undefined && err !== null) {
    console.error(String(err));
  } else {
    console.error("Unknown error.");
  }

  process.exit(2);
});