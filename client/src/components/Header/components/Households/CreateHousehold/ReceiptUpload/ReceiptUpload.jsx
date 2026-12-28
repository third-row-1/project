import { useState } from "react";
import "./ReceiptUpload.css";

const RECEIPTS_COUNT = 3;
const MAX_SIZE = 10 * 1024 * 1024; // 10MB, כמו בשרת

function getFilesError(files) {
    if (files.length !== RECEIPTS_COUNT) return "יש לבחור בדיוק 3 קבלות יחד";
    if (files.some((file) => file.type !== "application/pdf")) return "ניתן להעלות קבצי PDF בלבד";
    if (files.some((file) => file.size > MAX_SIZE)) return "כל קובץ יכול להיות עד 10MB";
    return "";
}

const ReceiptUpload = ({ files, onChange, disabled }) => {

    const [error, setError] = useState("");

    const handleFiles = (fileList) => {
        const selected = Array.from(fileList);
        if (disabled || selected.length === 0) return;

        const filesError = getFilesError(selected);
        setError(filesError);
        onChange(filesError ? [] : selected);
    };

    const handleInputChange = (event) => {
        handleFiles(event.target.files);
        event.target.value = "";
    };

    const handleDrop = (event) => {
        event.preventDefault();
        handleFiles(event.dataTransfer.files);
    };

    return (
        <div>
            <label
                className="receipt-upload"
                onDragOver={(event) => event.preventDefault()}
                onDrop={handleDrop}
            >
                <input
                    className="receipt-upload__input"
                    type="file"
                    accept="application/pdf"
                    multiple
                    disabled={disabled}
                    onChange={handleInputChange}
                />
                <strong>העלאת קבלות (אופציונלי)</strong>
                <span>גררו לכאן 3 קבלות PDF או לחצו לבחירה</span>
                <small>*ניתוח באמצעות AI, שים לב שייתכנו אי דיוקים בניתוח</small>
            </label>

            {files.length > 0 && (
                <ul className="receipt-upload__files">
                    {files.map((file, index) => (
                        <li key={index}>{file.name}</li>
                    ))}
                </ul>
            )}

            {error && <p className="notebook-error" role="alert">{error}</p>}
        </div>
    );
};

export default ReceiptUpload;
