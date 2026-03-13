import { getBudgetsWithDetails } from "@/app/actions/budgetActions";
import { getCompanySettings } from "@/app/actions/settingsActions";
import { ProposalView } from "@/components/budgets/proposal-view";
import { notFound } from "next/navigation";

export default async function ProposalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const budgets = await getBudgetsWithDetails();
  const budget = budgets.find(b => b.id === id);
  const company = await getCompanySettings();

  if (!budget) {
    notFound();
  }

  return <ProposalView budget={budget} company={company} />;
}
