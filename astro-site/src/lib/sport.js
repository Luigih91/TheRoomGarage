import snapshot from "./sport-summary.generated.json";
import { createSnapshotProvider } from "./sport-model.mjs";

export const sport = createSnapshotProvider(snapshot);
