import Page from "../views/LegalNotesPage";
import { PageShell } from "../PageShell";

export default function LegalNotes(props) {
  return (
    <PageShell>
      <Page {...props} />
    </PageShell>
  );
}
