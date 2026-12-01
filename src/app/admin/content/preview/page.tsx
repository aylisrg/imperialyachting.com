import { AdminHeader } from "../../components/AdminHeader";
import { ContentNav } from "../components/ContentNav";
import { ContentPreview } from "@/components/content/ContentPreview";

// Behind the admin login (middleware): sample data of all five content places, no database rows needed.
export default function ContentPreviewPage() {
  return (
    <>
      <AdminHeader />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <ContentNav current="/admin/content/preview" />
      </div>
      <ContentPreview />
    </>
  );
}
