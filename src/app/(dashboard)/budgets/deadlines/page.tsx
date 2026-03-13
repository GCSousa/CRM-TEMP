import { getPaymentTerms } from "@/app/actions/paymentTermActions";
import { PaymentTermsView } from "@/components/deadlines/payment-terms-view";

export default async function DeadlinesPage() {
  const terms = await getPaymentTerms();

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Prazos e Condições
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Gerencie os prazos de pagamento e os acréscimos financeiros aplicados.
        </p>
      </div>
      <div className="mt-8 max-w-screen-2xl mx-auto">
        <PaymentTermsView terms={terms} />
      </div>
    </main>
  );
}
