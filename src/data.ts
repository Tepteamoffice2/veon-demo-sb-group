// Verified facts only: veon/client.json (C-001…C-034, company.contacts, socials).
export const NOTE = "Розділ у розробці";
export const phones = {
  house: { tel: "+380673332444", text: "(067) 333-24-44" },
  office: { tel: "+380960921111", text: "(096) 092-11-11" },
  machines: { tel: "+380961920000", text: "(096) 192-00-00" },
  sales: { tel: "+380969522222", text: "(096) 952-22-22" },
};
export const emails = { office: "info@sb-group.com.ua", sales: "sb.neruhomist2@gmail.com" };
export const nav = [
  ["Будинки", "#budynky"], ["Об'єкти", "#obiekty"], ["Послуги", "#posluhy"],
  ["Спецтехніка", "#spetstekhnika"], ["Компанія", "#kompaniia"], ["Контакти", "#kontakty"],
] as const;
export const mapUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Львів, вул. Виговського, 29б");
export const socials = [
  ["Instagram", "https://www.instagram.com/sb.group.building/"],
  ["Facebook", "https://www.facebook.com/sbgrouplviv/"],
  ["YouTube", "https://www.youtube.com/channel/UCBHdYZDmfR4UNBCseSLwp2A"],
] as const;
