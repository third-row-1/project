import { useId, useState } from 'react';
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';

export default function NotebookField({
    id, label, type = 'text', icon, error, hint, inputRef, ...inputProps
}) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const [visible, setVisible] = useState(false);
    const isPassword = type === 'password';
    const Icon = icon ?? (isPassword ? LockKeyhole : type === 'email' ? Mail : null);
    const VisibilityIcon = visible ? EyeOff : Eye;

    return (
        <div className="notebook-field">
            <label htmlFor={inputId}>{label}</label>
            <div className="notebook-field-control" data-icon={!!Icon} data-toggle={isPassword}>
                {Icon && <Icon className="notebook-field-icon" size={19} aria-hidden="true" />}
                <input
                    {...inputProps}
                    ref={inputRef}
                    className="notebook-input"
                    id={inputId}
                    type={isPassword && visible ? 'text' : type}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={[error && inputId + '-error', hint && inputId + '-hint'].filter(Boolean).join(' ') || undefined}
                />
                {isPassword && (
                    <button
                        type="button"
                        className="notebook-field-toggle"
                        aria-label={visible ? 'הסתרת ' + label : 'הצגת ' + label}
                        onClick={() => setVisible(!visible)}
                        disabled={inputProps.disabled}
                    >
                        <VisibilityIcon size={19} aria-hidden="true" />
                    </button>
                )}
            </div>
            {hint && <small id={inputId + '-hint'}>{hint}</small>}
            {error && <p className="notebook-error" id={inputId + '-error'} role="alert">{error}</p>}
        </div>
    );
}
