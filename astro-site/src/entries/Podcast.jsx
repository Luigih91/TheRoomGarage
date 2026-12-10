import Page from "../views/PodcastPage";
import { PageShell } from "../PageShell";

export default function Podcast(props) {
  return (
    <PageShell>
      <Page {...props} />
    </PageShell>
  );
}
