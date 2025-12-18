import GalleryPageClient from "./gallery-page-client";
import { Suspense } from "react";
import { Loader } from "lucide-react";

function LoadingFallback() {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader className="h-8 w-8 animate-spin" />
      </div>
    );
}


export default function GalleryPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
        <GalleryPageClient />
    </Suspense>
  );
}
