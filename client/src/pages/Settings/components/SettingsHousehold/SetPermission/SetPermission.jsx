function SetPermission({ member, onClose }) {
    return (
        <div>
            <h3>שינוי הרשאה למשתמש {member.userName}</h3>

            <button type="button" onClick={onClose}>
                סגור
            </button>
        </div>
    );
}

export default SetPermission;