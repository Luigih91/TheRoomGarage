import Page from "../views/ArticlePage";
import { PageShell } from "../PageShell";

export default function Article(props) {
  return (
    <PageShell>
      <Page {...props} />
    </PageShell>
  );
}
