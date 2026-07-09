import { redirect } from "next/navigation";
import { listLeads } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function LeadsIndex() {
  let firstId = "1";
  try {
    const leads = await listLeads();
    if (leads[0]) firstId = leads[0].id;
  } catch {
    // cae al id por defecto
  }
  redirect(`/leads/${firstId}`);
}
