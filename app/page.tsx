import { Suspense } from "react";
import ImageConverter from "@/components/ImageConverter";

export default function Home() {
  return (
    <Suspense>
      <ImageConverter />
    </Suspense>
  );
}
