import Page from "../views/HomePage";
import { PageShell } from "../PageShell";
import { Toaster } from "../components/ui/sonner";

export default function Home(props) {
  return (
    <PageShell>
      <Page {...props} />
      <Toaster theme="dark" position="bottom-right" richColors />
    </PageShell>
  );
}
