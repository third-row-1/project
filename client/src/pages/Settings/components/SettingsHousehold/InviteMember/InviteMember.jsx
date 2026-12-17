function InviteMember({ onClose }) {
    return (
        <div>
            <h3>הזמנת חבר חדש למשק הבית</h3>

            <button type="button" onClick={onClose}>
                סגור
            </button>
        </div>
    );
}

export default InviteMember;