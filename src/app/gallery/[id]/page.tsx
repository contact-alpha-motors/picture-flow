import GalleryPageClient from "./gallery-page-client";

export default function GalleryPage({ params }: { params: { id: string } }) {
  return <GalleryPageClient params={params} />;
}
