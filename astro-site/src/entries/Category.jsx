import Page from "../views/CategoryPage";
import { PageShell } from "../PageShell";

export default function Category(props) {
  return (
    <PageShell>
      <Page {...props} />
    </PageShell>
  );
}
