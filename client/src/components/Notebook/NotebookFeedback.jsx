export default function NotebookFeedback({ children, error = false, className }) {
    const classes = [className, !children && "visually-hidden"].filter(Boolean).join(" ");
    return (
        <p className={classes || undefined} role={error ? "alert" : "status"}>
            {children}
        </p>
    );
}
