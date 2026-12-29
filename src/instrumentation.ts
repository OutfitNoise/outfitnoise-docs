/** Builds the search index when the server starts, so that the first person who searches does not wait for it. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { prepare } = await import("./lib/search");
  await prepare();
}
