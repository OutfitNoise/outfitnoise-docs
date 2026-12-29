export const dynamic = "force-dynamic";
/** Says only that this server answers. */
export const GET = () => Response.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
