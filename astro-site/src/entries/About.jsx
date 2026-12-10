import Page from "../views/AboutPage";
import { PageShell } from "../PageShell";

export default function About(props) {
  return (
    <PageShell>
      <Page {...props} />
    </PageShell>
  );
}
