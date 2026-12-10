import Page from "../views/NewsroomPage";
import { PageShell } from "../PageShell";

export default function Newsroom(props) {
  return (
    <PageShell>
      <Page {...props} />
    </PageShell>
  );
}
