import { buildWindows } from "./build-windows.mjs";
try {
  buildWindows("standard");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
