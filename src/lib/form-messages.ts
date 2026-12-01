// What people see (pop-up) and receive (confirmation email) after submitting a
// form. Only forms listed here get the pop-up + email; others keep the toast.
//
// PLACEHOLDER COPY — replace with the team's wording when it arrives.
// In email bodies, {{name}} is replaced with the person's first name.

export type FormMessage = {
  popupTitle: string;
  popupMessage: string;
  emailSubject: string;
  emailBody: string;
};

export const FORM_MESSAGES: Record<string, FormMessage> = {
  community: {
    popupTitle: "Welcome to Web3Ladies! 💜",
    popupMessage:
      "Your application has been received. Please check your email (and your spam or promotions folder) for the next steps.",
    emailSubject: "Welcome to Web3Ladies — next steps",
    emailBody:
      "Hi {{name}},\n\nThank you for applying to join the Web3Ladies community. We've received your application and will be in touch with the next steps soon.\n\nWith love,\nThe Web3Ladies Team",
  },
  event_host: {
    popupTitle: "Hosting request received 💜",
    popupMessage:
      "Thank you for applying to host with Web3Ladies. Please check your email (and your spam or promotions folder) for what happens next.",
    emailSubject: "We've received your Web3Ladies hosting request",
    emailBody:
      "Hi {{name}},\n\nThank you for submitting a hosting request to Web3Ladies. We review every application personally and will get back to you soon.\n\nWith love,\nThe Web3Ladies Team",
  },
  partner: {
    popupTitle: "Thank you for reaching out 💜",
    popupMessage:
      "Your partnership inquiry has been received. Please check your email (and your spam or promotions folder) for the next steps.",
    emailSubject: "Your Web3Ladies partnership inquiry",
    emailBody:
      "Hi {{name}},\n\nThank you for your interest in partnering with Web3Ladies. Our partnerships team will review your inquiry and reach out soon.\n\nWarm regards,\nThe Web3Ladies Team",
  },
};
