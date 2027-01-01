import { Tags } from "lucide-react";
import MasterDataPage from "./MasterDataPage";

export default function GenresPage() {
  return (
    <MasterDataPage
      type="genres"
      title="Genres"
      singularLabel="Genre"
      subtitle="Manage movie genres, descriptions, and active status."
      icon={Tags}
      namePlaceholder="e.g., Action, Sci-Fi, Comedy"
      secondaryPlaceholder="Short description of this genre..."
    />
  );
}
