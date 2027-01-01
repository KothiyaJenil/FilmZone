import { Languages } from "lucide-react";
import MasterDataPage from "./MasterDataPage";

export default function LanguagesPage() {
  return (
    <MasterDataPage
      type="languages"
      title="Languages"
      singularLabel="Language"
      subtitle="Manage supported movie languages and ISO codes."
      icon={ Languages }
      hasCode
      namePlaceholder="e.g., Hindi, Gujarati, Tamil"
      secondaryPlaceholder="e.g., hi, gu, ta"
    />
  );
}
