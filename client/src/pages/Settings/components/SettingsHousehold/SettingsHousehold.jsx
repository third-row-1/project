import { useState } from "react";
import { useAuth } from "../../../../context/AuthContext";
import { useHousehold } from "../../../../context/HouseholdContext";
import "./SettingsHousehold.css";

import InviteMember from "./InviteMember/InviteMember";
import LeaveHousehold from "./leaveHousehold/leaveHousehold";
import RemoveMember from "./RemoveMember/RemoveMember";
import SetPermission from "./SetPermission/SetPermission";

const mockMembers = [
  { idUser: "mock-1", userName: "משה כהן", role: "admin" },
  { idUser: "mock-2", userName: "דוד לוי", role: "member" },
  { idUser: "mock-3", userName: "יוסף ישראלי", role: "member" },
];

function SettingsHousehold() {
  const { user } = useAuth();
  const { selectedHousehold } = useHousehold();

  const [activeAction, setActiveAction] = useState(null);
  const [otherMembers, setOtherMembers] = useState(mockMembers);

  if (!user || !selectedHousehold) {
    return <p dir="rtl">יש לבחור משק בית כדי להציג את ההגדרות שלו.</p>;
  }

  const isAdmin = selectedHousehold.role === "admin";

  const getMemberById = (userId) => {
  };

  const members = [
    {
      idUser: user.idUser,
      userName: user.userName,
      role: selectedHousehold.role,
    },
    ...otherMembers,
  ];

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
    setOtherMembers(prevMembers =>
      prevMembers.map(member =>
        member.idUser === memberId
          ? { ...member, role: newRole }
          : member
      )
    );
  }

  function handleMemberRemoved(memberId) {
    setOtherMembers(prevMembers =>
      prevMembers.filter(member =>
        member.idUser !== memberId
      )
    );
  }

  function handleCloseAction() {
    setActiveAction(null);
  }

  return (
    <section className="settings-household" dir="rtl">
      <h2>{selectedHousehold.name}</h2>
      <h3>חברי משק הבית</h3>

      <ul className="household-members">
        {members.map((member) => {
          const isCurrentUser =
            member.idUser === user.idUser;

          return (
            <li
              className="household-member"
              key={member.idUser}
            >
              <div className="household-member-info">
                <strong>
                  {member.userName}
                  {isCurrentUser && " (אני)"}
                </strong>

                <span>
                  {member.role === "admin"
                    ? "מורשה"
                    : "לא מורשה"}
                </span>
              </div>

              {isAdmin && !isCurrentUser && (
                <div className="household-member-actions">
                  <button
                    type="button"
                    onClick={() => handleChangeRole(member)}
                  >
                    שינוי הרשאה
                  </button>

                  <button
                    type="button"
                    className="household-remove-button"
                    onClick={() => handleRemoveMember(member)}
                  >
                    הסרה
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {isAdmin && (
        <button
          type="button"
          className="household-invite-button"
          onClick={handleInviteMember}
        >
          + הזמנת חבר חדש
        </button>
      )}

      <button
        type="button"
        className="household-leave-button"
        onClick={handleLeaveHousehold}
      >
        עזיבת משק הבית
      </button>

      {activeAction && (isAdmin || activeAction.type === "leaveHousehold") && (
        <div className="household-modal-overlay">
          <div className="household-modal">

            {activeAction.type === "setPermission" && (
              <SetPermission
                member={activeAction.member}
                onClose={handleCloseAction}
                onPermissionChanged={handlePermissionChanged}
              />
            )}

            {activeAction.type === "removeMember" && (
              <RemoveMember
                member={activeAction.member}
                onClose={handleCloseAction}
                onMemberRemoved={handleMemberRemoved}
              />
            )}

            {activeAction.type === "inviteMember" && (
              <InviteMember
                onClose={handleCloseAction}
              />
            )}

            {activeAction.type === "leaveHousehold" && (
              <LeaveHousehold
                onClose={handleCloseAction}
              />
            )}

          </div>
        </div>
      )}
    </section>
  );
}

export default SettingsHousehold;