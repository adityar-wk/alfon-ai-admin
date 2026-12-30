/** English version of a message written in another language; messages already in English have none. */
export type Translation = { language: string; /** BCP 47 code, for the lang attribute */ code: string; english: string };

export type NativeMsg = { from: "guest" | "ai"; text: string; time: string; translation: Translation };

const thread = (language: string, code: string, msgs: ["guest" | "ai", string, string, string][]): NativeMsg[] =>
  msgs.map(([from, time, text, english]) => ({ from, time, text, translation: { language, code, english } }));

/** Demo chats for guests who write in their own language. ALFON AI answers in the language the guest used. */
const NATIVE_CHATS: Record<string, { /** the web task this chat is about */ task?: string; msgs: NativeMsg[] }> = {
  "Sarah Chen": {
    task: "Baby Cot Setup",
    msgs: thread("Mandarin", "zh-Hans", [
      ["guest", "10:24 AM", "你好，我们带着宝宝入住704房间，可以帮我们准备一张婴儿床吗？", "Hello, we are staying in Room 704 with our baby. Could you set up a baby cot for us?"],
      ["ai", "10:24 AM", "您好，陈女士。当然可以，我已通知客房部为您准备婴儿床和床上用品。", "Hello, Ms. Chen. Of course. I have asked Housekeeping to prepare a baby cot and bedding for you."],
      ["guest", "10:26 AM", "谢谢！我们中午12点前回房间，希望那时能准备好。", "Thank you! We will be back in the room before 12 noon and hope it can be ready by then."],
      ["ai", "10:26 AM", "好的，我已告诉客房部您中午12点前回来。", "Understood. I have told Housekeeping that you will be back before 12 noon."],
    ]),
  },
  "Isabella Rossi": {
    task: "Extra Towels",
    msgs: thread("Italian", "it", [
      ["guest", "9:40 AM", "Buongiorno! Siamo in quattro nella camera 2104. Potremmo avere degli asciugamani da bagno in più?", "Good morning! There are four of us in Room 2104. Could we have some extra bath towels?"],
      ["ai", "9:40 AM", "Buongiorno, signora Rossi. Certamente, ho chiesto al personale ai piani di portarvi altri asciugamani per quattro persone.", "Good morning, Ms. Rossi. Certainly, I have asked Housekeeping to bring you more towels for four people."],
    ]),
  },
  "Noah Martinez": {
    msgs: thread("Spanish", "es", [
      ["guest", "8:48 AM", "Buenos días. ¿Podrían preparar la habitación para la noche y dejar unas botellas de agua extra?", "Good morning. Could you do the turndown service and leave a few extra bottles of water?"],
      ["ai", "8:48 AM", "Buenos días, señor Martinez. Por supuesto, ya he avisado al equipo de limpieza.", "Good morning, Mr. Martinez. Of course, I have already let the Housekeeping team know."],
      ["guest", "9:10 AM", "Todo perfecto, muchas gracias.", "Everything is perfect, thank you very much."],
    ]),
  },
  "Grace Kim": {
    msgs: thread("Korean", "ko", [
      ["guest", "8:18 AM", "안녕하세요. 227호실인데요, 수건을 새로 가져다주실 수 있나요?", "Hello. This is Room 227. Could you bring us some fresh towels?"],
      ["ai", "8:18 AM", "안녕하세요, 고객님. 네, 객실 관리팀에 수건을 요청해 두었습니다.", "Hello. Yes, I have asked the Housekeeping team for towels."],
    ]),
  },
};

export const nativeChat = (guest: string): NativeMsg[] | undefined => NATIVE_CHATS[guest]?.msgs;
/** the same chat, only when it is the one a web task came from */
export const nativeChatForTask = (guest: string, title: string): NativeMsg[] | undefined =>
  NATIVE_CHATS[guest]?.task === title ? NATIVE_CHATS[guest].msgs : undefined;
