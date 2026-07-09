export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startAutopilotLoop } = await import("@/lib/ai/autopilot");
    startAutopilotLoop();
  }
}
