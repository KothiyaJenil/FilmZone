import { Layers } from "lucide-react";
import MasterDataPage from "./MasterDataPage";

export default function FormatsPage() {
  return (
    <MasterDataPage
      type="formats"
      title="Movie Formats"
      singularLabel="Format"
      subtitle="Manage exhibition formats (2D, 3D, IMAX, 4DX, Dolby Atmos)."
      icon={Layers}
      namePlaceholder="e.g., IMAX 3D, 4DX, Dolby Atmos"
      secondaryPlaceholder="Short description of this screening format..."
    />
  );
}
