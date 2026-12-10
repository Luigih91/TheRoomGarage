import Page from "../views/PrivacyPage";
import { PageShell } from "../PageShell";

export default function Privacy(props) {
  return (
    <PageShell>
      <Page {...props} />
    </PageShell>
  );
}
