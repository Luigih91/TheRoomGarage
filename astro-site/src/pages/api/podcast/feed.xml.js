import { podcastFeed, rssResponse } from "../../../lib/feeds";
export const GET = () => rssResponse(podcastFeed());
