import { Link } from "react-router-dom";
import { Topbar } from "../components/Topbar";
import { SetupTabs } from "../components/SetupTabs";
import { Page, Button } from "../components/ui";
import { CompensationEditor } from "../components/CompensationEditor";
import { useGoNextStep } from "../data/onboarding";
import { currencyLabel, useCompensationSettings } from "../data/compensation";

export default function CompensationSetup() {
  const goNext = useGoNextStep(8);
  const { currency } = useCompensationSettings();

  return (
    <>
      <Topbar title="Compensation" backTo="/onboarding" />
      <Page>
        <SetupTabs />
        <div className="max-w-3xl">
          <CompensationEditor
            title="Compensation types"
            description={
              <>
                Staff can log these on complaint and escalated tasks. Amounts are in {currencyLabel(currency)}.{" "}
                <Link to="/onboarding/property" className="font-medium text-brand hover:underline">Change currency</Link>
              </>
            }
          />
        </div>

        <div className="mt-6 flex justify-end">
          <Button onClick={goNext}>Continue →</Button>
        </div>
      </Page>
    </>
  );
}
