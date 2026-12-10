import { editorialFeed, rssResponse } from "../../lib/feeds";
export const GET = () => rssResponse(editorialFeed());
