import { Link } from "react-router-dom";
import AuthNotebook from "../../components/AuthNotebook/AuthNotebook";
import { useAuth } from "../../context/AuthContext";

const reportContact = import.meta.env.VITE_ACCESSIBILITY_CONTACT?.trim();
const reportEmail = /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/u.test(reportContact ?? "");
const reportUrl = reportEmail
  ? `mailto:${reportContact}?subject=${encodeURIComponent("דיווח נגישות ל־Nerd Cart")}`
  : reportContact?.startsWith("https://") ? reportContact : null;

export default function AccessibilityStatement() {
  const { isAuthenticated } = useAuth();

  return (
    <AuthNotebook title="הצהרת נגישות" illustration="mail" focusTitle>
      <p>אנחנו עובדים על כך שיהיה אפשר להשתמש ב־Nerd Cart במחשב ובטלפון, גם בעזרת מקלדת וטכנולוגיות מסייעות.</p>

      <section aria-labelledby="accessibility-adjustments">
        <h2 id="accessibility-adjustments">מה כבר הנגשנו</h2>
        <ul>
          <li>דילוג ישירות לתוכן הראשי, סימון מיקוד ברור ופתיחה וסגירה של תפריטי הניווט במקלדת.</li>
          <li>חלונות פעולה עם כותרת מזוהה והחזרת המיקוד לכפתור הפותח כשהוא זמין.</li>
          <li>שדות התחברות והגדרות עם תוויות, שיוך שגיאות לשדות והודעות משוב שמוגדרות להקראה.</li>
          <li>כפתורי כמות עם שם המוצר, תוויות לכמות וליחידת מידה, וסטטוסים שמוצגים גם בטקסט.</li>
        </ul>
        <p>בדקנו ניווט במקלדת, את עץ הנגישות של הדפדפן והגדלת טקסט ל־200% בתצוגות מחשב וטלפון. בדיקה עם קורא מסך במכשיר פיזי עדיין לא בוצעה.</p>
      </section>

      <section aria-labelledby="accessibility-reporting">
        <h2 id="accessibility-reporting">דיווח על בעיית נגישות</h2>
        <p>כדי שנוכל לשחזר את הבעיה, כדאי לציין את שם המסך, מה ניסיתם לעשות ומה קרה. אם ידועים לכם סוג המכשיר, הדפדפן או קורא המסך, אפשר לצרף גם אותם.</p>
        {reportUrl ? (
          <a className="notebook-secondary" href={reportUrl}>
            {reportEmail ? "שליחת דיווח בדוא״ל" : "פתיחת טופס דיווח על בעיית נגישות"}
          </a>
        ) : (
          <p>ערוץ הדיווח עדיין לא פורסם.</p>
        )}
      </section>

      <p><Link className="statement-back-link" to={isAuthenticated ? "/" : "/login"} state={{ pageTurn: 'back' }}>
        {isAuthenticated ? "חזרה לרשימת הקניות" : "חזרה להתחברות"}
      </Link></p>
    </AuthNotebook>
  );
}
