import { buildWindows } from "./build-windows.mjs";
try {
  buildWindows("offline");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
