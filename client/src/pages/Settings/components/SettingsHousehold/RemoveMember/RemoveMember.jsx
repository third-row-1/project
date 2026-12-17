function RemoveMember({ member, onClose }) {
    return (
        <div>
            <h3>הסרת המשתמש {member.userName}</h3>

            <button type="button" onClick={onClose}>
                סגור
            </button>
        </div>
    );
}

export default RemoveMember;