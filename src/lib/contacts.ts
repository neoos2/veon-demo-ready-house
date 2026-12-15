// Client contacts — only from veon/client.json (company.contacts, socials).
export const PHONE = "+380988557878";
export const PHONE_TEXT = "+380 98 855 78 78";
export const TEL = `tel:${PHONE}`;
export const VIBER = "viber://chat?number=%2B380988557878";
export const TELEGRAM = "https://t.me/readyhouse";
export const EMAIL = "readyhousekyiv@gmail.com";
export const SOCIALS = [
  { name: "Instagram", icon: "instagram", url: "https://www.instagram.com/ready_house_kyiv", note: "ready_house_kyiv", followers: 30300 },
  { name: "Facebook", icon: "facebook", url: "https://www.facebook.com/ReadyHouseKyiv", note: "ReadyHouseKyiv", followers: 6700 },
  { name: "YouTube", icon: "youtube", url: "https://www.youtube.com/channel/UCq00UMMNQahJ7IukhMjNJ2g", note: "відеоогляди щотижня", followers: 0 },
  { name: "Telegram-канал", icon: "telegram", url: "https://t.me/readyhousekyiv", note: "readyhousekyiv", followers: 4200 },
] as const;
export const YOUTUBE = SOCIALS[2].url;
export const SOON = "Розділ у розробці";
