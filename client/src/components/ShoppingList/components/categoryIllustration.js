export default function categoryIllustration(category = "") {
  if (/ירק|פירות|פרי/.test(category)) return "produce";
  if (/משקאות|שתייה|שתיה/.test(category)) return "drinks";
  if (/מזווה|בסיס|דגנים|אפייה|קמח/.test(category)) return "pantry";
  if (/חלב|ביצים/.test(category)) return "dairy";
  return "bag";
}
