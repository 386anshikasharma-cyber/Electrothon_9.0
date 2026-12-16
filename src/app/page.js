import MainPage from "@/components/MainPage/MainPage";
import EventsGalleryLoader from "@/components/Gallery/EventsGalleryLoader";
import RunOfShowLoader from "@/components/Timeline/RunOfShowLoader";
import Sponsors from "@/components/Sponsors/Sponsors";
import Organizers from "@/components/Organisers/Organisers";
import FAQ from "@/components/FAQ/FAQ";
import ContactFooter from "@/components/ContactFooter/ContactFooter";

export default function Home() {
  return (
    <>
      <MainPage />
      <EventsGalleryLoader />
      <RunOfShowLoader />
      <Sponsors />
      <Organizers />
      <FAQ />
      <ContactFooter />
    </>
  );
}
