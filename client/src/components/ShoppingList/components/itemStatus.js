export const statusLabels = {
  approved: "אושר",
  system_suggested: "הצעת מערכת",
  user_suggested: "הצעת משתמש",
  in_cart: "בעגלה",
};

export const statusOrder = {
  approved: 1,
  system_suggested: 2,
  user_suggested: 3,
  in_cart: 4,
};

export function getItemStatus(item) {
  return item.statuses?.at(-1);
}
