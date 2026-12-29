/** The phone with the chat is a script of its own, with its own React: public/work/confidence/chat-phone.js.
 *  It is loaded once. Each phone is started in an empty box and stopped when its box goes. */
export type ChatPhoneKind = 'loop' | 'try';
type Start = (box: HTMLElement, kind: ChatPhoneKind) => () => void;

declare global {
  interface Window {
    startChatPhone?: Start;
  }
}

let loading: Promise<Start> | null = null;

export function loadChatPhone(): Promise<Start> {
  loading ??= new Promise<Start>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = '/work/confidence/chat-phone.js';
    script.onload = () => (window.startChatPhone ? resolve(window.startChatPhone) : reject(new Error('chat phone did not start')));
    script.onerror = () => {
      /* the next try loads it again */
      loading = null;
      script.remove();
      reject(new Error('chat phone did not load'));
    };
    document.head.append(script);
  });
  return loading;
}
