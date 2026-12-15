import MainPage from "@/components/MainPage/MainPage";
import EventsGallery from "@/components/Gallery/EventsGallery";
import RunOfShow from "@/components/Timeline/RunOfShow";
//import AssortedPrizes from "@/components/assortedprizes/AssortedPrizes";
import Sponsors from "@/components/Sponsors/Sponsors";
import Organizers from "@/components/Organisers/Organisers";

export default function Home() {
  return (
    <>
      <MainPage />
      <EventsGallery />
      <RunOfShow />
      <Sponsors />
      <Organizers />
    </>
  );
}
