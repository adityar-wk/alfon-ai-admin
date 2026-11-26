import type { MessageTemplate } from "../components/GuestChat";

/** Ready-made guest replies shared by the desktop and mobile chats ({name} becomes the guest's first name). */
export const MESSAGE_TEMPLATES: MessageTemplate[] = [
  { label: "Request confirmed", text: "Hi {name}, your request has been confirmed and our team is taking care of it. Let us know if there is anything else we can arrange." },
  { label: "Room ready", text: "Hi {name}, your room is ready whenever you are. Please stop by the front desk if you need anything at all." },
  { label: "Late check-out offer", text: "Hi {name}, we would be happy to offer a late check-out. Would you like us to arrange it for you?" },
  { label: "Service recovery", text: "Hi {name}, we are sorry for the inconvenience. Our manager is looking into this right now and will update you shortly." },
  { label: "Thank you", text: "Hi {name}, thank you for staying with us. We hope to welcome you back soon!" },
];

export const fillTemplate = (text: string, guestName: string) => text.replace("{name}", guestName.split(" ")[0]);
