/**
 * Cloudflare Worker for R2 image uploads and reads.
 *
 * Deploy this worker with an R2 bucket binding called BUCKET
 * and an API_TOKEN secret for auth.
 *
 * Setup:
 *   1. npx wrangler init worker
 *   2. Copy this file to worker/src/index.ts
 *   3. Add to wrangler.toml:
 *        [[r2_buckets]]
 *        binding = "BUCKET"
 *        bucket_name = "your-bucket-name"
 *   4. Set the API token secret:
 *        npx wrangler secret put API_TOKEN
 *   5. Deploy:
 *        npx wrangler deploy
 *
 * Routes:
 *   POST   /upload          - Upload an image (multipart form data, field: "file")
 *   GET    /images/:key     - Get an image by key
 *   DELETE /images/:key     - Delete an image by key
 *   GET    /images          - List all images
 */

interface Env {
  BUCKET: R2Bucket;
  API_TOKEN: string;
}

function unauthorized() {
  return new Response("Unauthorized", { status: 401 });
}

function cors(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("Access-Control-Allow-Origin", "*");
  headers.set("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Authorization, Content-Type");
  return new Response(response.body, { ...response, headers });
}

function authorize(request: Request, env: Env): boolean {
  const auth = request.headers.get("Authorization");
  return auth === `Bearer ${env.API_TOKEN}`;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // Handle CORS preflight
    if (request.method === "OPTIONS") {
      return cors(new Response(null, { status: 204 }));
    }

    const url = new URL(request.url);
    const path = url.pathname;

    // POST /upload
    if (request.method === "POST" && path === "/upload") {
      if (!authorize(request, env)) return cors(unauthorized());

      const formData = await request.formData();
      const file = formData.get("file") as File | null;

      if (!file) {
        return cors(
          new Response(JSON.stringify({ error: "No file provided" }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          })
        );
      }

      const ext = file.name.split(".").pop() || "jpg";
      const key = `${crypto.randomUUID()}.${ext}`;

      await env.BUCKET.put(key, file.stream(), {
        httpMetadata: { contentType: file.type },
      });

      return cors(
        new Response(
          JSON.stringify({ key, url: `${url.origin}/images/${key}` }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }
        )
      );
    }

    // GET /images/:key
    if (request.method === "GET" && path.startsWith("/images/")) {
      const key = path.replace("/images/", "");
      const object = await env.BUCKET.get(key);

      if (!object) {
        return cors(new Response("Not found", { status: 404 }));
      }

      const headers = new Headers();
      headers.set(
        "Content-Type",
        object.httpMetadata?.contentType || "image/jpeg"
      );
      headers.set("Cache-Control", "public, max-age=31536000, immutable");

      return cors(new Response(object.body, { status: 200, headers }));
    }

    // DELETE /images/:key
    if (request.method === "DELETE" && path.startsWith("/images/")) {
      if (!authorize(request, env)) return cors(unauthorized());

      const key = path.replace("/images/", "");
      await env.BUCKET.delete(key);

      return cors(
        new Response(JSON.stringify({ deleted: key }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );
    }

    // GET /images - list all
    if (request.method === "GET" && path === "/images") {
      if (!authorize(request, env)) return cors(unauthorized());

      const list = await env.BUCKET.list();
      const images = list.objects.map((obj) => ({
        key: obj.key,
        size: obj.size,
        uploaded: obj.uploaded,
        url: `${url.origin}/images/${obj.key}`,
      }));

      return cors(
        new Response(JSON.stringify({ images }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );
    }

    return cors(new Response("Not found", { status: 404 }));
  },
};
