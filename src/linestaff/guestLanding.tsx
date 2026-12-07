import { useState } from "react";
import { MessageCircle, ChevronLeft } from "lucide-react";
import { PhoneFrame } from "./mobile";
import { LobbyButton, LobbyCheckbox, LobbyLabel, LobbyLink, LobbyScreen, LOBBY_FIELD } from "../components/LobbyAuth";

type Step = "form" | "connect" | "sent";

/** What a guest sees after scanning the in-room QR code: confirm the stay with room number and last name, then open WhatsApp. */
export function GuestLandingPrototype() {
  const [step, setStep] = useState<Step>("form");
  const [room, setRoom] = useState("");
  const [lastName, setLastName] = useState("");
  const [consent, setConsent] = useState(false);

  const formValid = room.trim() && lastName.trim() && consent;
  const reset = () => { setStep("form"); setConsent(false); };

  return (
    <PhoneFrame dark>
      {step === "form" && (
        <LobbyScreen title="Guest sign in">
          <form onSubmit={(e) => { e.preventDefault(); if (formValid) setStep("connect"); }}>
            <LobbyLabel htmlFor="guest-room">Room number</LobbyLabel>
            <input id="guest-room" value={room} onChange={(e) => setRoom(e.target.value)} placeholder="e.g. 1406" inputMode="numeric" className={LOBBY_FIELD} />

            <div className="mt-5">
              <LobbyLabel htmlFor="guest-last-name">Last name</LobbyLabel>
              <input id="guest-last-name" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="As on your booking" autoComplete="family-name" className={LOBBY_FIELD} />
            </div>

            <div className="mt-6">
              <LobbyCheckbox checked={consent} onChange={setConsent}>
                I agree to the <LobbyLink>Terms of Service</LobbyLink> and <LobbyLink>Privacy Policy</LobbyLink>.
              </LobbyCheckbox>
            </div>

            <LobbyButton type="submit" disabled={!formValid} className="mt-6">Continue</LobbyButton>
          </form>
        </LobbyScreen>
      )}

      {step === "connect" && (
        <LobbyScreen title={`Welcome, ${lastName.trim()}`}>
          <p className="text-center text-[14.5px] leading-relaxed text-white/75">
            Your stay in Room {room.trim()} is confirmed. Chat with Alfon, your AI concierge, on WhatsApp, day or night.
          </p>
          <LobbyButton onClick={() => setStep("sent")} className="mt-6">
            <MessageCircle className="h-5 w-5" /> Continue on WhatsApp
          </LobbyButton>
          <button onClick={reset} className="mx-auto mt-4 flex items-center gap-1 text-[13.5px] font-medium text-white/70 hover:text-white">
            <ChevronLeft className="h-4 w-4" /> Not you? Go back
          </button>
        </LobbyScreen>
      )}

      {step === "sent" && (
        <LobbyScreen title="Opening WhatsApp">
          <p className="text-center text-[14.5px] leading-relaxed text-white/75">
            We've started a chat with Alfon about Room {room.trim()}. If WhatsApp didn't open, tap below to try again.
          </p>
          <LobbyButton onClick={() => setStep("sent")} className="mt-6">
            <MessageCircle className="h-5 w-5" /> Open WhatsApp
          </LobbyButton>
          <button onClick={reset} className="mx-auto mt-4 flex items-center gap-1 text-[13.5px] font-medium text-white/70 hover:text-white">
            <ChevronLeft className="h-4 w-4" /> Back to sign in
          </button>
        </LobbyScreen>
      )}
    </PhoneFrame>
  );
}
