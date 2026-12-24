import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useHousehold } from "../../context/HouseholdContext";
import NotebookDialog from "../../components/NotebookDialog/NotebookDialog";
import {
  createSpecialList,
  deleteList,
  getHouseholdListsByType,
} from "../../services/shoppingListService";

const listSections = [
  { type: "current_week", title: "הרשימה השבועית הנוכחית" },
  { type: "previous_week", title: "רשימות משבועות קודמים" },
  { type: "special", title: "רשימות מיוחדות" },
];

function HouseholdLists({ householdId, isAdmin }) {
  const navigate = useNavigate();
  const { token } = useAuth();

  const [sections, setSections] = useState(null);
  const [loadError, setLoadError] = useState("");

  const [newListName, setNewListName] = useState("");
  const [createError, setCreateError] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const createDialogRef = useRef(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState("");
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
        if (active) setLoadError("לא הצלחנו לטעון את הרשימות.");
      });

    return () => {
      active = false;
    };
  }, [householdId, token]);

  function openCreateDialog() {
    setNewListName("");
    setCreateError("");
    createDialogRef.current.showModal();
  }

  async function handleCreateList() {
    if (isCreating) return;

    const name = newListName.trim();

    if (!name) {
      setCreateError("יש להזין שם לרשימה.");
      return;
    }

    setIsCreating(true);
    setCreateError("");

    try {
      const newList = await createSpecialList(householdId, name, token);

      setSections((previousSections) =>
        previousSections.map((section) =>
          section.type === "special"
            ? { ...section, lists: [newList, ...section.lists] }
            : section
        )
      );

      createDialogRef.current?.close();
    } catch {
      setCreateError("לא הצלחנו ליצור את הרשימה. נסי שוב.");
    } finally {
      setIsCreating(false);
    }
  }

  function openDeleteDialog(list) {
    setDeleteTarget(list);
    setDeleteError("");
    deleteDialogRef.current.showModal();
  }

  async function confirmDelete() {
    if (!deleteTarget || isDeleting) return;

    const listId = deleteTarget._id;
    setIsDeleting(true);
    setDeleteError("");

    try {
      await deleteList(listId, token);

      setSections((previousSections) =>
        previousSections.map((section) => ({
          ...section,
          lists: section.lists.filter((list) => list._id !== listId),
        }))
      );

      deleteDialogRef.current?.close();
    } catch {
      setDeleteError("לא הצלחנו למחוק את הרשימה. נסי שוב.");
    } finally {
      setIsDeleting(false);
    }
  }

  if (loadError) return <p role="alert">{loadError}</p>;
  if (!sections) return <p role="status">טוענת רשימות…</p>;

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
                    onClick={() => {
                      if (type === "current_week") {
                        navigate("/current-shopping-list");
                        return;
                      }
                    
                      if (type === "special") {
                        navigate("/special-shopping-list", {
                          state: { shoppingList: list },
                        });
                        return;
                      }
                    
                      if (type === "previous_week") {
                        navigate("/previous-shopping-list", {
                          state: { shoppingList: list },
                        });
                      }
                    }}
                  >
                    {list.name}
                  </button>

                  {type === "special" && isAdmin && (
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

          {type === "special" && isAdmin && (
            <button type="button" onClick={openCreateDialog}>
              הוספת רשימה חדשה
            </button>
          )}
        </section>
      ))}

      <NotebookDialog
        dialogRef={createDialogRef}
        title="הוספת רשימה חדשה"
        error={createError}
        busy={isCreating}
        confirmLabel="הוספה"
        pendingLabel="מוסיפה…"
        onSubmit={handleCreateList}
      >
        <label htmlFor="new-list-name">שם הרשימה</label>
        <input
          id="new-list-name"
          value={newListName}
          onChange={(event) => setNewListName(event.target.value)}
          disabled={isCreating}
          required
        />
      </NotebookDialog>

      <NotebookDialog
        dialogRef={deleteDialogRef}
        title="מחיקת רשימה"
        error={deleteError}
        busy={isDeleting}
        confirmLabel="כן, למחוק"
        pendingLabel="מוחקת…"
        onSubmit={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      >
        <p>למחוק את הרשימה ״{deleteTarget?.name}״?</p>
      </NotebookDialog>
    </>
  );
}

export default function SavedLists() {
  const { selectedHousehold } = useHousehold();
  const householdId = selectedHousehold?.householdId;

  return (
   <div className="notebook-page" dir="rtl">
     <h1 className="notebook-title">הרשימות שלך</h1>

      {householdId ? (
        <HouseholdLists
          key={householdId}
          householdId={householdId}
          isAdmin={selectedHousehold?.role === "admin"}
        />
      ) : (
        <p>בחרי משק בית מהתפריט כדי לראות את הרשימות שלו.</p>
      )}
    </div>
  );
}
