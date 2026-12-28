export default function closeNotebookDialog(dialog) {
    if (!dialog?.open || dialog.hasAttribute("data-closing")) return;

    dialog.setAttribute("data-closing", "");
    const exit = dialog.getAnimations().find(
        (animation) => animation.animationName === "notebook-dialog-out"
    );

    function finish() {
        dialog.removeAttribute("data-closing");
        if (dialog.open) dialog.close();
    }

    if (exit) {
        exit.finished.then(finish, finish);
    } else {
        finish();
    }
}
