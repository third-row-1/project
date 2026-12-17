
import { useAuth } from "../../../../context/AuthContext";
import { useHousehold } from "../../../../context/HouseholdContext";
import "./SettingsHousehold.css";

const mockMembers = [
  { idUser: "mock-1", userName: "משה כהן", role: "admin" },
  { idUser: "mock-2", userName: "דוד לוי", role: "member" },
  { idUser: "mock-3", userName: "יוסף ישראלי", role: "member" },
];

function SettingsHousehold() {
  const { user } = useAuth();
  const { selectedHousehold } = useHousehold();

  if (!user || !selectedHousehold) {
    return <p dir="rtl">יש לבחור משק בית כדי להציג את ההגדרות שלו.</p>;
  }

  const isAdmin = selectedHousehold.role === "admin";

  const members = [
    {
      idUser: user.idUser,
      userName: user.userName,
      role: selectedHousehold.role,
    },
    ...mockMembers,
  ];

  function handleChangeRole(member) {
    console.log("Change role:", member);
  }

  function handleRemoveMember(member) {
    console.log("Remove member:", member);
  }

  function handleInviteMember() {
    console.log("Invite member:", selectedHousehold.householdId);
  }

  function handleLeaveHousehold() {
    console.log("Leave household:", selectedHousehold.householdId);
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
    </section>
  );
}

export default SettingsHousehold;