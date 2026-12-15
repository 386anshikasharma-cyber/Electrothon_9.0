import MainPage from "@/components/MainPage/MainPage";
import EventsGalleryLoader from "@/components/Gallery/EventsGalleryLoader";
import RunOfShowLoader from "@/components/Timeline/RunOfShowLoader";
import Sponsors from "@/components/Sponsors/Sponsors";

export default function Home() {
  return (
    <>
      <MainPage />
      <EventsGalleryLoader />
      <RunOfShowLoader />
      <Sponsors />
    </>
  );
}
