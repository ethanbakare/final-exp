import { openMail } from '@/projects/site-nav/openMail';

/** The buttons call pressMail; MailHost, mounted once for the whole site, answers. */
type Show = (button: HTMLElement) => void;
let show: Show | null = null;
export const answerMail = (answer: Show | null) => {
  show = answer;
};

/** Opens the email window out of this button, or closes it into it; `after` ms, for a menu that closes first.
 *  While the site has no mail key (next.config.mjs sets MAIL_WINDOW), it opens the visitor's own mail app. */
export const pressMail = (button: HTMLElement | null, after = 0) => {
  if (!process.env.MAIL_WINDOW || !show || !button) openMail();
  else if (after) setTimeout(() => show?.(button), after);
  else show(button);
};
