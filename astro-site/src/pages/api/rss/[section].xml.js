import { sectionFeeds } from "../../../lib/content";
import { editorialFeed, rssResponse } from "../../../lib/feeds";

export const getStaticPaths = () => Object.keys(sectionFeeds).map(section => ({ params: { section } }));
export const GET = ({ params }) => rssResponse(editorialFeed(params.section));
