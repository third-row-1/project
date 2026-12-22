import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import ShoppingList from '../../components/ShoppingList/ShoppingList';
import { useHousehold } from '../../context/HouseholdContext';
import {
    deleteList,
    getHouseholdListsByType,
} from '../../services/shoppingListService';

const listSections = [
    { type: 'current_week', title: 'הרשימה השבועית הנוכחית' },
    { type: 'previous_week', title: 'רשימות משבועות קודמים' },
    { type: 'special', title: 'רשימות מיוחדות' },
];

function HouseholdLists({ householdId, canDelete }) {
  const { token } = useAuth();
    const [sections, setSections] = useState(null);
    const [loadError, setLoadError] = useState('');
    const [selectedListId, setSelectedListId] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleteError, setDeleteError] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);
    const deleteDialogRef = useRef(null);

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
                if (active) setLoadError('לא הצלחנו לטעון את הרשימות.');
            });

        return () => {
            active = false;
        };
    }, [householdId, token]);

    function openDeleteDialog(list) {
        setDeleteTarget(list);
        setDeleteError('');
        deleteDialogRef.current.showModal();
    }

    async function confirmDelete() {
        if (!deleteTarget || isDeleting) return;

        const listId = deleteTarget._id;
        setIsDeleting(true);
        setDeleteError('');

        try {
            await deleteList(listId, token);

            setSections((previousSections) =>
                previousSections.map((section) => ({
                    ...section,
                    lists: section.lists.filter((list) => list._id !== listId),
                }))
            );

            setSelectedListId((currentId) =>
                currentId === listId ? null : currentId
            );

            deleteDialogRef.current?.close();
        } catch {
            setDeleteError('לא הצלחנו למחוק את הרשימה. נסי שוב.');
        } finally {
            setIsDeleting(false);
        }
    }

    if (loadError) return <p role="alert">{loadError}</p>;
    if (!sections) return <p role="status">טוענת רשימות…</p>;

    const selectedList = sections
        .flatMap(({ lists }) => lists)
        .find((list) => list._id === selectedListId);

    return (
        <>
            {sections.map(({ type, title, lists }) => (
                <section key={type}>
                    <h2>{title}</h2>

                    {lists.length === 0 ? (
                        <p>אין רשימות מסוג זה.</p>
                    ) : (
                        <ul>
                            {lists.map((list) => (
                                <li key={list._id}>
                                    <button
                                        type="button"
                                        aria-pressed={selectedListId === list._id}
                                        onClick={() => setSelectedListId(list._id)}
                                    >
                                        {list.name}
                                    </button>

                                    {type === 'special' && canDelete && (
                                        <button
                                            type="button"
                                            aria-label={`מחיקת הרשימה ${list.name}`}
                                            onClick={() => openDeleteDialog(list)}
                                        >
                                            <span aria-hidden="true">🗑</span>
                                        </button>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            ))}

            {selectedList && (
                <section aria-label={selectedList.name}>
                    <button
                        type="button"
                        onClick={() => setSelectedListId(null)}
                    >
                        סגירת רשימה
                    </button>

                    <ShoppingList
                        key={selectedList._id}
                        list={selectedList}
                    />
                </section>
            )}

            <dialog
                ref={deleteDialogRef}
                aria-labelledby="delete-list-title"
                onClose={() => setDeleteTarget(null)}
                onCancel={(event) => {
                    if (isDeleting) event.preventDefault();
                }}
            >
                <h2 id="delete-list-title">מחיקת רשימה</h2>
                <p>למחוק את הרשימה ״{deleteTarget?.name}״?</p>

                {deleteError && <p role="alert">{deleteError}</p>}

                <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => deleteDialogRef.current.close()}
                >
                    ביטול
                </button>

                <button
                    type="button"
                    disabled={isDeleting}
                    onClick={confirmDelete}
                >
                    {isDeleting ? 'מוחקת…' : 'כן, למחוק'}
                </button>
            </dialog>
        </>
    );
}

export default function SavedLists() {
    const { selectedHousehold } = useHousehold();
    const householdId = selectedHousehold?.householdId;

    return (
        <div dir="rtl">
            <h1>הרשימות שלך</h1>

            {householdId ? (
                <HouseholdLists
                    key={householdId}
                    householdId={householdId}
                    canDelete={selectedHousehold?.role === 'admin'}
                />
            ) : (
                <p>בחרי משק בית מהתפריט כדי לראות את הרשימות שלו.</p>
            )}
        </div>
    );
}