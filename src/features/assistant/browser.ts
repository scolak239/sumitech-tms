export function shouldSubmitOnEnter(event: {
  key: string;
  shiftKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  metaKey: boolean;
  isComposing: boolean;
  keyCode: number;
}) {
  return event.key === "Enter" && !event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey
    && !event.isComposing && event.keyCode !== 229;
}

export function openAssistantTab(href: string) {
  let tab: Window | null = null;
  try {
    // Open a blank document so we can detect a blocked popup and detach its opener before loading the app.
    tab = window.open("about:blank", "_blank");
    if (!tab || tab.closed) return false;
    tab.opener = null;
    if (tab.opener !== null) {
      tab.close();
      return false;
    }
    tab.location.replace(href);
    return true;
  } catch {
    tab?.close();
    return false;
  }
}
