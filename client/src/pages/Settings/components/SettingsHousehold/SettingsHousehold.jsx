import { Plus, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import NotebookArt from "../../../../components/Notebook/NotebookArt";
import { useAuth } from "../../../../context/AuthContext";
import { useHousehold } from "../../../../context/HouseholdContext";
import { getHouseholdById } from "../../../../services/householdService";
import "./SettingsHousehold.css";

import InviteMember from "./InviteMember/InviteMember";
import LeaveHousehold from "./LeaveHousehold/LeaveHousehold";
import RemoveMember from "./RemoveMember/RemoveMember";
import SetPermission from "./SetPermission/SetPermission";

function SettingsHousehold() {
  const { user, token } = useAuth();
  const { selectedHousehold } = useHousehold();

  const [activeAction, setActiveAction] = useState(null);
  const [members, setMembers] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const householdId = selectedHousehold?.householdId;

  useEffect(() => {
    if (!householdId || !token) return;

    let ignore = false;

    async function loadMembers() {
      setIsLoading(true);
      setError("");
      setMembers([]);
      setInvitations([]);
      setActiveAction(null);

      try {
        const data = await getHouseholdById(
          householdId,
          token
        );

        if (!ignore) {
          setMembers(data.members);
          setInvitations(data.invitations ?? []);

        }

      } catch (error) {
        if (!ignore) {
          setError("טעינת חברי משק הבית נכשלה");
          console.error(error);
        }

      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadMembers();

    return () => {
      ignore = true;
    };

  }, [householdId, token, refreshKey]);

  const unavailable = !user || !householdId || !token;
  if (unavailable || isLoading || error) {
    return (
      <section className="notebook-page">
        <h1 className="notebook-title">הגדרות משק בית</h1>
        <p role={!unavailable && !isLoading && error ? "alert" : "status"}>
          {unavailable ? "יש לבחור משק בית כדי להציג את ההגדרות שלו."
            : isLoading ? "טוען את חברי משק הבית…" : error}
        </p>
      </section>
    );
  }

  const isAdmin = members.some(
    member =>
      member.userId === user._id &&
      member.role === "admin"
  );

  function handleChangeRole(member) {
    setActiveAction({ type: "setPermission", member });
  }

  function handleRemoveMember(member) {
    setActiveAction({ type: "removeMember", member });
  }

  function handleInviteMember() {
    setActiveAction({ type: "inviteMember" });
  }

  function handleLeaveHousehold() {
    setActiveAction({ type: "leaveHousehold" });
  }

  function handlePermissionChanged(memberId, newRole) {
    setMembers(prevMembers =>
      prevMembers.map(member =>
        member.userId === memberId
          ? { ...member, role: newRole }
          : member
      )
    );
  }

  function handleMemberRemoved(memberId) {
    setMembers(prevMembers =>
      prevMembers.filter(member =>
        member.userId !== memberId
      )
    );
  }

  function handleCloseAction() {
    setActiveAction(null);
  }

  return (
      <section className="notebook-page settings-household" dir="rtl">
        <h1 className="notebook-title">הגדרות משק בית</h1>
        <h2 className="household-selected"><NotebookArt name="house" width={33} height={33} />{selectedHousehold.name}</h2>

      <h2 className="household-section-title">חברי משק הבית</h2>

      <ul className="household-members">
        {members.map(member => {
          const isCurrentUser =
            member.userId === user._id;

          return (
            <li
              className="household-member"
              key={member.userId}
            >
              <div className="household-member-info">
                <strong><NotebookArt name="person" width={30} height={30} />
                  {member.userName}
                  {isCurrentUser && " (אני)"}
                </strong>

                <span className="household-role" data-admin={member.role === "admin"}>
                  {member.role === "admin"
                    ? "מורשה"
                    : "לא מורשה"}
                </span>
              </div>

              {isAdmin && !isCurrentUser && (
                <div className="household-member-actions">
                  <button
                    type="button"
                    className="notebook-secondary"
                    onClick={() =>
                      handleChangeRole(member)
                    }
                  >
                    שינוי הרשאה
                  </button>

                  <button
                    type="button"
                    className="notebook-secondary household-remove-button"
                    aria-label={`הסרת ${member.userName}`}
                    onClick={() =>
                      handleRemoveMember(member)
                    }
                  >
                    <Trash2 size={19} aria-hidden="true" />
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {isAdmin && (
        <>
          <hr className="household-divider" />

          <h2 className="household-section-title"><NotebookArt name="mail" width={31} height={31} /> הזמנות בהמתנה</h2>

          {invitations.length === 0 ? (
            <p>אין הזמנות ממתינות</p>
          ) : (
            <ul className="household-members household-invitations">
              {invitations.map(invitation => (
                <li
                  className="household-member"
                  key={invitation.userId}
                >
                  <div className="household-member-info">
                    <strong>{invitation.userName}</strong>
                    <span className="household-role">ממתין לאישור</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {isAdmin && (
               <button
          type="button"
          className="household-invite-button notebook-primary"
          onClick={handleInviteMember}
        >
          <Plus size={19} aria-hidden="true" /> הזמנת חבר חדש
        </button>
      )}

      <button
        type="button"
        className="notebook-secondary household-leave-button"
        onClick={handleLeaveHousehold}
      >
        עזיבת משק הבית
      </button>

      {activeAction &&
        (isAdmin || activeAction.type === "leaveHousehold") && (
          <>

              {activeAction.type === "setPermission" && (
                <SetPermission
                  member={activeAction.member}
                  onClose={handleCloseAction}
                  onPermissionChanged={
                    handlePermissionChanged
                  }
                />
              )}

              {activeAction.type === "removeMember" && (
                <RemoveMember
                  member={activeAction.member}
                  onClose={handleCloseAction}
                  onMemberRemoved={
                    handleMemberRemoved
                  }
                />
              )}

              {activeAction.type === "inviteMember" && (
                <InviteMember
                  onClose={handleCloseAction}
                  onInvited={() => setRefreshKey(prev => prev + 1)}
                />
              )}

              {activeAction.type === "leaveHousehold" && (
                <LeaveHousehold
                  onClose={handleCloseAction}
                />
              )}

          </>
        )}
    </section>
  );
}

export default SettingsHousehold;