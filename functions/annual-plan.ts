// The document and authentication live in a private, production-only service.
interface Env {
  ANNUAL_PLAN?: { fetch(request: Request): Promise<Response> };
}

export const onRequest: PagesFunction<Env> = ({ request, env }) => {
  const url = new URL(request.url);
  if (url.hostname !== 'finegold.mn' || !env.ANNUAL_PLAN) {
    return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }
  if (url.protocol !== 'https:' || url.pathname === '/annual-plan/') {
    return Response.redirect('https://finegold.mn/annual-plan', 303);
  }
  return env.ANNUAL_PLAN.fetch(request);
};
