import Page from "../views/GrandPrixPage";
import { PageShell } from "../PageShell";

export default function GrandPrix(props) {
  return (
    <PageShell>
      <Page {...props} />
    </PageShell>
  );
}
