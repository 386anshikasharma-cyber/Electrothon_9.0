import dynamic from "next/dynamic";
import MainPage from "@/components/MainPage/MainPage";
import EventsGalleryLoader from "@/components/Gallery/EventsGalleryLoader";

const RunOfShow = dynamic(() => import("@/components/RunOfShow/RunOfShow"));

export default function Home() {
  return (
    <>
      <MainPage />
      <EventsGalleryLoader />
      <RunOfShow />
    </>
  );
}
