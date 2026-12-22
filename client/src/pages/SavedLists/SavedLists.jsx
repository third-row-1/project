import { useEffect, useState } from 'react';
import { useHousehold } from '../../context/HouseholdContext';
import { getHouseholdListsByType } from '../../services/shoppingListService';
import { useAuth } from '../../context/AuthContext';

const listSections = [
    { type: 'current_week', title: 'הרשימה השבועית הנוכחית' },
    { type: 'previous_week', title: 'רשימות משבועות קודמים' },
    { type: 'special', title: 'רשימות מיוחדות' },
];

function HouseholdLists({ householdId }) {
    const { token } = useAuth();
    const [sections, setSections] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;

        Promise.all(
            listSections.map(async (section) => ({
                ...section,
                lists: await getHouseholdListsByType(householdId, section.type, token),
            }))
        )
            .then((results) => {
                if (active) setSections(results);
            })
            .catch(() => {
                if (active) setError('לא הצלחנו לטעון את הרשימות.');
            });

        return () => {
            active = false;
        };
    }, [householdId, token]);

    if (error) return <p role="alert">{error}</p>;
    if (!sections) return <p role="status">טוענת רשימות…</p>;

    return sections.map(({ type, title, lists }) => (
        <section key={type}>
            <h2>{title}</h2>
            {lists.length > 0 ? (
                <ul>
                    {lists.map((list) => (
                        <li key={list._id}>{list.name}</li>
                    ))}
                </ul>
            ) : (
                <p>אין רשימות מסוג זה.</p>
            )}
        </section>
    ));
}

export default function SavedLists() {
    const { selectedHousehold } = useHousehold();
    const householdId = selectedHousehold?.householdId;

    return (
        <div dir="rtl">
            <h1>הרשימות שלך</h1>
            {householdId ? (
                <HouseholdLists key={householdId} householdId={householdId} />
            ) : (
                <p>בחרי משק בית מהתפריט כדי לראות את הרשימות שלו.</p>
            )}
        </div>
    );
}