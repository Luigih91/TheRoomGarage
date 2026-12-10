import Page from "../views/AuthorPage";
import { PageShell } from "../PageShell";

export default function Author(props) {
  return (
    <PageShell>
      <Page {...props} />
    </PageShell>
  );
}
