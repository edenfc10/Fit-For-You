import { fallbackReply, readsAsRequest } from "../fallback";
import type { Provider } from "../turn";

/** Stands in for the model in development and tests: same contract, no network, no cost. */
export const fakeProvider: Provider = async (turn) => {
  await new Promise((resolve) => setTimeout(resolve, 700));
  if (turn.history.length === 0 && !readsAsRequest(turn.message)) {
    return {
      type: "question",
      text: "איך יהיה בחוץ, ועד כמה חגיגי האירוע?",
      quickReplies: ["חם וחגיגי, כמו חתונה בחוף", "קר ויומיומי", "ערב אלגנטי"],
    };
  }
  return fallbackReply(turn);
};
