import { useState, useEffect } from "react";
import NameGateway from "./components/NameGateway";
import FarmaanToHeroPortal from "./components/FarmaanToHeroReveal";

import { weddingData } from "./config/weddingData";
import WeddingExperience from "./components/WeddingExperience";
export default function App() {
  const [guestName, setGuestName] = useState(weddingData.farmaan.defaultGuest);
  const [gatewayOpen, setGatewayOpen] = useState(true);
  const [farmaanOpened, setFarmaanOpened] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlGuest = params.get("guest");
    if (urlGuest && urlGuest.trim()) {
      setGuestName(urlGuest.trim());
      setGatewayOpen(false);
    }
  }, []);

  // Lock vertical scrolling until the user taps the wax seal to unroll the Farmaan
  useEffect(() => {
    if (!farmaanOpened) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [farmaanOpened]);

  return (
    <div className="min-h-screen w-full text-[#f5e29f] bg-[#080404]">
      <NameGateway
        isOpen={gatewayOpen}
        onConfirm={(name) => {
          setGuestName(name);
          setGatewayOpen(false);
        }}
      />

      <FarmaanToHeroPortal
        guestName={guestName}
        isReady={!gatewayOpen}
        onEditGuest={() => setGatewayOpen(true)}
        onOpenChange={setFarmaanOpened}
      />

      
      {farmaanOpened && <WeddingExperience initialGuestName={guestName} />}
    </div>
  );
}