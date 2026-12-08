// Copy buttons: data-copy holds the text, data-copy-from names the element that does.
for (const button of document.querySelectorAll<HTMLButtonElement>("[data-copy], [data-copy-from]")) {
  const label = button.textContent ?? "Copy";
  button.addEventListener("click", async () => {
    const from = button.dataset.copyFrom;
    const text = button.dataset.copy ?? (from ? document.querySelector(from)?.textContent : "") ?? "";
    try {
      await navigator.clipboard.writeText(text.trim());
      button.textContent = "Copied";
      button.dataset.done = "";
    } catch {
      button.textContent = "Select and copy";
    }
    setTimeout(() => {
      button.textContent = label;
      delete button.dataset.done;
    }, 1600);
  });
}
