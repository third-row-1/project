import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, Plus, Trash2, BellRing } from "lucide-react";
import "./SavedLists.css";
import { useAuth } from "../../context/AuthContext";
import { useHousehold } from "../../context/HouseholdContext";
import NotebookLoader from "../../components/Notebook/NotebookLoader";
import NotebookArt from "../../components/Notebook/NotebookArt";
import NotebookDialog from "../../components/NotebookDialog/NotebookDialog";
import closeNotebookDialog from "../../components/NotebookDialog/closeNotebookDialog";
import useNotebookListMotion from "../../hooks/useNotebookListMotion";
import { fadeOutNotebookEntries } from "../../utils/notebookMotion";
import {
  createSpecialList,
  deleteList,
  getHouseholdListsByType,
} from "../../services/shoppingListService";

import {
  isUpcomingSpecialList,
  getUpcomingSpecialListDays,
} from "../../utils/specialListReminder";

const listSections = [
  { type: "current_week", title: "השבוע הנוכחי", illustration: "produce", path: "/current-shopping-list" },
  { type: "previous_week", title: "שבועות קודמים", illustration: "calendar", path: "/previous-shopping-list", tone: "warm" },
  { type: "special", title: "רשימות מיוחדות", illustration: "heart", path: "/special-shopping-list", tone: "warm" },
];

function HouseholdLists({ householdId, isAdmin }) {
  const { token } = useAuth();
  const { notifySpecialListsChanged } = useHousehold();

  const [sections, setSections] = useState(null);
  const [createdListId, setCreatedListId] = useState(null);
  const specialEntriesRef = useRef(null);
  const captureListChange = useNotebookListMotion(sections, specialEntriesRef, ":scope > li");
  const [loadError, setLoadError] = useState("");

  const [scheduledDate, setScheduledDate] = useState("");

  const [newListName, setNewListName] = useState("");
  const [createError, setCreateError] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const createDialogRef = useRef(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const deleteDialogRef = useRef(null);
  const specialListsTitleRef = useRef(null);
  const deleted = useRef(false);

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
    setScheduledDate("");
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
      const newList = await createSpecialList(
        householdId,
        name,
        scheduledDate || null,
        token
      );
      notifySpecialListsChanged();
      await closeNotebookDialog(createDialogRef.current);

      captureListChange();
      setCreatedListId(newList._id);
      setSections((previousSections) =>
        previousSections.map((section) =>
          section.type === "special"
            ? { ...section, lists: [newList, ...section.lists] }
            : section
        )
      );
    } catch {
      setCreateError("לא הצלחנו ליצור את הרשימה. נסי שוב.");
    } finally {
      setIsCreating(false);
    }
  }

  function openDeleteDialog(list) {
    deleted.current = false;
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

      notifySpecialListsChanged();
      deleted.current = true;
      await closeNotebookDialog(deleteDialogRef.current);

      const entry = document.getElementById(`saved-list-${listId}`);
      if (entry && specialEntriesRef.current?.contains(entry)) {
        await fadeOutNotebookEntries([entry]);
      }

      captureListChange();
      setSections((previousSections) =>
        previousSections.map((section) => ({
          ...section,
          lists: section.lists.filter((list) => list._id !== listId),
        }))
      );
    } catch {
      setDeleteError("לא הצלחנו למחוק את הרשימה. נסי שוב.");
    } finally {
      setIsDeleting(false);
    }
  }

  if (loadError) return <p role="alert">{loadError}</p>;
  if (!sections) return <NotebookLoader label="טוען רשימות שמורות…" />;

  const displayedSections = sections.map((section) => {
    if (section.type !== "special") {
      return section;
    }

    return {
      ...section,
      lists: [...section.lists].sort((a, b) => {
        const daysA =
          getUpcomingSpecialListDays(a.scheduledDate)
          ?? Number.MAX_SAFE_INTEGER;

        const daysB =
          getUpcomingSpecialListDays(b.scheduledDate)
          ?? Number.MAX_SAFE_INTEGER;

        return daysA - daysB;
      }),
    };
  });

  return (
    <>
      <div className="notebook-card-grid saved-lists-grid notebook-page-enter">
        {displayedSections.map(({ type, title, illustration, path, tone, lists }) => (
          <section key={type} className="notebook-card" data-list-type={type} data-tone={tone}>
            <header className="saved-list-card-header">
              <h2 className="notebook-card-title"
                ref={type === "special" ? specialListsTitleRef : undefined}
                tabIndex={type === "special" ? -1 : undefined}>
                <NotebookArt name={illustration} width={34} height={34} />
                {title}

                {type === "special" &&
                  lists.some(list => isUpcomingSpecialList(list.scheduledDate)) && (
                    <BellRing size={20} />
                  )
                }
              </h2>
              {type === "special" && isAdmin && (
                <button type="button" className="notebook-primary saved-list-add" onClick={openCreateDialog}>
                  <Plus size={20} aria-hidden="true" /> הוספת רשימה חדשה
                </button>
              )}
            </header>
            {lists.length === 0 ? <p>אין רשימות מסוג זה.</p> : (
              <ul
                className={`saved-list-entries${type === "special" ? " saved-list-entries--notes" : ""}`}
                ref={type === "special" ? specialEntriesRef : undefined}
              >
                {lists.map((list) => (
                  <li key={list._id} id={`saved-list-${list._id}`}
                    className={list._id === createdListId ? "saved-list-entry-new" : undefined}>
                    <Link to={path} state={{ shoppingList: list, householdId }}>
                      <span className="saved-list-name">
                        {list.name}

                        {type === "special" && list.scheduledDate && (
                          <span className="special-list-date">
                            {new Date(list.scheduledDate).toLocaleDateString("he-IL", {
                              day: "numeric",
                              month: "long",
                              timeZone: "UTC"
                            })}
                          </span>
                        )}

                        {type === "special" &&
                          isUpcomingSpecialList(list.scheduledDate) && (
                            <span className="special-list-reminder">
                              <BellRing size={16} />
                              מועד הקנייה מתקרב
                            </span>
                          )
                        }
                      </span>
                      {type !== "special" && <ChevronLeft size={18} aria-hidden="true" />}
                    </Link>
                    {type === "special" && isAdmin && (
                      <button type="button" aria-label={`מחיקת הרשימה ${list.name}`}
                        onClick={() => openDeleteDialog(list)}>
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <NotebookDialog
        dialogRef={createDialogRef}
        title="הוספת רשימה חדשה"
        illustration="heart"
        error={createError}
        busy={isCreating}
        confirmLabel="הוספה"
        pendingLabel="מוסיפה…"
        onSubmit={handleCreateList}
      >
        <label htmlFor="new-list-name">שם הרשימה</label>
        <input
          id="new-list-name"
          className="notebook-input"
          value={newListName}
          onChange={(event) => setNewListName(event.target.value)}
          disabled={isCreating}
          required
        />

        <label htmlFor="scheduled-date">
          תאריך הקנייה (אופציונלי)
        </label>
        <input
          id="scheduled-date"
          className="notebook-input"
          type="date"
          value={scheduledDate}
          onChange={(event) => setScheduledDate(event.target.value)}
          disabled={isCreating}
        />

      </NotebookDialog>

      <NotebookDialog
        dialogRef={deleteDialogRef}
        focusCancel
        title="מחיקת רשימה"
        error={deleteError}
        busy={isDeleting}
        confirmLabel="כן, למחוק"
        pendingLabel="מוחקת…"
        onSubmit={confirmDelete}
        description={deleteTarget && `למחוק את הרשימה ״${deleteTarget.name}״?`}
        onClose={() => {
          setDeleteTarget(null);
          if (deleted.current) specialListsTitleRef.current?.focus();
        }}
      />
    </>
  );
}

export default function SavedLists() {
  const { selectedHousehold } = useHousehold();
  const householdId = selectedHousehold?.householdId;

  return (
    <section className="notebook-page">
      <h1 className="notebook-title saved-lists-title">
        <NotebookArt name="bookmark" width={38} height={38} />
        הרשימות שלך
      </h1>

      {householdId ? (
        <HouseholdLists
          key={householdId}
          householdId={householdId}
          isAdmin={selectedHousehold?.role === "admin"}
        />
      ) : (
        <p>בחרי משק בית מהתפריט כדי לראות את הרשימות שלו.</p>
      )}
    </section>
  );
}
