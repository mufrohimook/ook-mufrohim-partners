import "server-only";
import { revalidateTag } from "next/cache";

export function revalidatePublicContent() {
  revalidateTag("public-content", { expire: 0 });
}
