import { redis } from "../lib/redis";

export async function GET(request, { params }) {
    const { id } = await params;

    const url = await redis.get(id);

    if (!url) {
        return Response.json({ error: "Link not found or expired" }, { status: 404 });
    }

    return Response.redirect(url);
}