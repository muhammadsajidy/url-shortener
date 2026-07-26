import { redis } from "../lib/redis";

export async function POST(request) {
    const res = await request.json();
    const { longURL, ttl } = res;
    const expiration = ttl ? parseInt(ttl, 10) : 3600;

    if (!longURL) {
        return Response.json({ error: "URL is required" }, { status: 400 });
    }

    const { origin } = new URL(request.url);
    const existingId = await redis.get(`long:${longURL}`);

    if (existingId) {
        return Response.json({ shortened: `${origin}/${existingId}` });
    }

    const uniqueId = crypto.randomUUID().slice(0, 7);
    const shortURL = `${origin}/${uniqueId}`;

    await Promise.all([
        redis.set(uniqueId, longURL, "EX", expiration),
        redis.set(`long:${longURL}`, uniqueId, "EX", expiration),
    ]);

    return Response.json({ shortened: shortURL });
}
