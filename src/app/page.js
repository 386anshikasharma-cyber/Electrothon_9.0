import MainPage from "@/components/MainPage/MainPage";
import EventsGalleryLoader from "@/components/Gallery/EventsGalleryLoader";
import RunOfShowLoader from "@/components/RunOfShow/RunOfShowLoader";

export default function Home() {
  return (
    <>
      <MainPage />
      <EventsGalleryLoader />
      <RunOfShowLoader />
    </>
  );
}
