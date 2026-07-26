import { redis } from "../../lib/redis";

export async function POST(request) {
    const res = await request.json();

    const { longURL, ttl } = res;

    if (!longURL) {
        return Response.json({ error: "URL is required" }, { status: 400 })
    }

    const currentUrl = request.url;
    const { origin } = new URL(currentUrl);

    const uniqueId = crypto.randomUUID().slice(0, 7);

    const shortURL = `${origin}/${uniqueId}`;    

    await redis.set(uniqueId, longURL, 'EX', ttl);

    return Response.json({ shortened: shortURL })
}