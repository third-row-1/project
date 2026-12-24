// import { useRef, useState } from 'react';
// import { analyzeReceipt, applyReceipt } from "../../services/receiptService.js";
// import styles from "./ReceiptUpload.module.css";

// const MAX_SIZE = 10 * 1024 * 1024; // 10MB, כמו בשרת

// const ERROR_BY_STATUS = {
//     400: 'הקובץ אינו PDF תקין.',
//     403: 'רק מנהלי משק הבית יכולים להעלות קבלה.',
//     413: 'הקובץ גדול מדי (עד 10MB).',
//     422: 'לא נמצאו פריטים תקינים לשמירה.',
//     429: 'בוצעו יותר מדי ניסיונות ניתוח. נסו שוב בעוד כמה דקות.',
//     502: 'ניתוח הקבלה נכשל. נסו שוב.',
// };


// function describeError(err) {
//     if (err instanceof TypeError) {
//         return 'לא ניתן להתחבר לשרת. בדקו את החיבור ונסו שוב.';
//     }
//     return ERROR_BY_STATUS[err.status] || 'אירעה שגיאה. נסו שוב.';
// }


// const isValidQuantity = (q) => Number.isFinite(Number(q)) && Number(q) > 0;


// // props:
// //   householdId  מזהה משק הבית (חובה)
// //   onApplied    פונקציה אופציונלית שנקראת אחרי שמירה מוצלחת (למשל לרענון הרשימות)
// export default function ReceiptUpload({ householdId, onApplied }) {
//     const inputRef = useRef(null);


//     const [stage, setStage] = useState('idle'); // idle | analyzing | review | saving | done
//     const [items, setItems] = useState([]);
//     const [unmatched, setUnmatched] = useState([]);
//     const [summary, setSummary] = useState(null);
//     const [error, setError] = useState('');


//     const reset = () => {
//         setStage('idle');
//         setItems([]);
//         setUnmatched([]);
//         setSummary(null);
//         setError('');
//         if (inputRef.current) inputRef.current.value = '';
//     };


//     async function handleFileChange(e) {
//         const file = e.target.files?.[0];
//         if (!file) return;


//         if (file.type !== 'application/pdf') {
//             setError('יש לבחור קובץ PDF.');
//             e.target.value = '';
//             return;
//         }
//         if (file.size > MAX_SIZE) {
//             setError('הקובץ גדול מדי (עד 10MB).');
//             e.target.value = '';
//             return;
//         }


//         setError('');
//         setStage('analyzing');
//         try {
//             const data = await analyzeReceipt(householdId, file);
//             setItems(
//                 (data.items ?? []).map((i) => ({ ...i, quantity: String(i.quantity) }))
//             );
//             setUnmatched(data.unmatched ?? []);
//             setStage('review');
//         } catch (err) {
//             setError(describeError(err));
//             setStage('idle');
//         } finally {
//             if (inputRef.current) inputRef.current.value = '';
//         }
//     }


//     const changeQuantity = (productId, quantity) =>
//         setItems((prev) => prev.map((i) => (i.productId === productId ? { ...i, quantity } : i)));


//     const removeItem = (productId) =>
//         setItems((prev) => prev.filter((i) => i.productId !== productId));


//     const hasInvalid = items.some((i) => !isValidQuantity(i.quantity));
//     const canSave = items.length > 0 && !hasInvalid && stage === 'review';


//     async function handleSave() {
//         if (!canSave) return;
//         setError('');
//         setStage('saving');
//         try {
//             const result = await applyReceipt(
//                 householdId,
//                 items.map((i) => ({ productId: i.productId, quantity: Number(i.quantity) }))
//             );
//             setSummary(result);
//             setStage('done');
//             onApplied?.(result);
//         } catch (err) {
//             setError(describeError(err));
//             setStage('review');
//         }
//     }


//     return (
//         <section className={styles.card} aria-labelledby="receipt-title">
//             <h2 id="receipt-title" className={styles.title}>
//                 העלאת קבלה
//             </h2>


//             {error && (
//                 <p className={${styles.message} ${styles.error}} role="alert">
//             {error}
//         </p>
//     )
// }


// {
//     (stage === 'idle' || stage === 'analyzing') && (
//         <>
//             <p className={styles.lead}>
//                 העלו קבלה בפורמט PDF, ונזהה את המוצרים שנקנו. לפני השמירה תוכלו לבדוק ולתקן.
//             </p>
//             <input
//                 ref={inputRef}
//                 id="receipt-file"
//                 className={styles.fileInput}
//                 type="file"
//                 accept="application/pdf"
//                 onChange={handleFileChange}
//                 disabled={stage === 'analyzing'}
//             />
//             <label
//                 htmlFor="receipt-file"
//                 className={${styles.button} ${stage === 'analyzing' ? styles.disabled : ''}}
//           >
//             {stage === 'analyzing' ? 'מנתח את הקבלה…' : 'בחירת קובץ PDF'}
//         </label >
//             { stage === 'analyzing' && (
//                 <p className={styles.hint} role="status">
//                     זה יכול לקחת כחצי דקה.
//                 </p>
//             )
// }
//         </>
//       )}


// {
//     (stage === 'review' || stage === 'saving') && (
//         <>
//             {items.length === 0 ? (
//                 <p className={${styles.message} ${styles.warning}}>
//             לא זוהו בקבלה מוצרים מהרשימה הראשית.
//         </p >
//           ) : (
//         <>
//             <p className={styles.lead}>
//                 בדקו את הפריטים שזוהו. אפשר לתקן כמות או להסיר שורה.
//             </p>
//             <div className={styles.tableWrap}>
//                 <table className={styles.table}>
//                     <thead>
//                         <tr>
//                             <th scope="col">מוצר</th>
//                             <th scope="col">בקבלה</th>
//                             <th scope="col">כמות</th>
//                             <th scope="col">
//                                 <span className={styles.srOnly}>הסרה</span>
//                             </th>
//                         </tr>
//                     </thead>
//                     <tbody>
//                         {items.map((item) => (
//                             <tr key={item.productId}>
//                                 <td>{item.productName}</td>
//                                 <td className={styles.muted}>{item.receiptName}</td>
//                                 <td>
//                                     <input
//                                         className={`${styles.qty} ${isValidQuantity(item.quantity) ? '' : styles.qtyInvalid
//                                             }`}
//                                         type="number"
//                                         inputMode="decimal"
//                                         min="0"
//                                         step="any"
//                                         value={item.quantity}
//                                         onChange={(e) => changeQuantity(item.productId, e.target.value)}
//                                         aria-label={כמות עבור ${item.productName}}
//                                     disabled={stage === 'saving'}
//                           />
//                                 </td>
//                                 <td>
//                                     <button
//                                         type="button"
//                                         className={styles.linkButton}
//                                         onClick={() => removeItem(item.productId)}
//                                         disabled={stage === 'saving'}
//                                         aria-label={הסרת ${item.productName}}
//                           >
//                                     הסרה
//                                 </button>
//                             </td>
//                       </tr>
//                     ))}
//                 </tbody>
//             </table>
//         </div >
//             </>
//           )
// }


// {
//     unmatched.length > 0 && (
//         <div className={${styles.message} ${styles.warning}}>
//               <p className={styles.unmatchedTitle}>לא זוהו ({unmatched.length}):</p>
//               <ul className={styles.unmatchedList}>
//                 {unmatched.map((u, idx) => (
//                   <li key={${u.receiptName}-${idx}}>{u.receiptName}</li>
//                 ))}
//               </ul >
//             </div >
//           )}


// {
//     items.length > 0 && (
//         <p className={styles.notice}>
//             שימו לב: השמירה מחליפה את הרשימה של שבוע שעבר במלואה.
//         </p>
//     )
// }


//           <div className={styles.actions}>
//             <button
//               type="button"
//               className={${styles.button} ${!canSave || stage === 'saving' ? styles.disabled : ''}}
//               onClick={handleSave}
//               disabled={!canSave || stage === 'saving'}
//             >
//               {stage === 'saving' ? 'שומר…' : 'שמירה כרשימה של שבוע שעבר'}
//             </button>
//             <button
//               type="button"
//               className={styles.linkButton}
//               onClick={reset}
//               disabled={stage === 'saving'}
//             >
//               ביטול
//             </button>
//           </div >
//         </>
//       )}


// {
//     stage === 'done' && summary && (
//         <>
//             <p className={${styles.message} ${styles.success}} role="status">
//             הרשימה של שבוע שעבר עודכנה: {summary.saved} פריטים נשמרו.
//         </p >
//         {
//             summary.skipped?.length > 0 && (
//                 <p className={${styles.message} ${styles.warning}} >
//             { summary.skipped.length } פריטים לא נשמרו כי חסרים להם נתונים במערכת.
//             </p >
//           )
// }
// <button type="button" className={styles.linkButton} onClick={reset}>
//     העלאת קבלה נוספת
// </button>
//         </>
//       )}
//     </section >
//   );
// }