// Ctrl-based tab navigation and actions.
//
//   Ctrl+k -> previous tab (-1)        cycles at the ends
//   Ctrl+j -> next tab     (+1)        cycles at the ends
//   Ctrl+x -> close the current tab
//   Ctrl+y -> copy the current tab's link to the clipboard
//
// These chords collide with Firefox built-ins (Ctrl+K search, Ctrl+J
// downloads, Ctrl+X cut, Ctrl+Y redo). A plain <key> element loses that
// race, so instead we grab keydown in the capture phase and preventDefault
// the built-in. We match on event.code (physical key) so it also works on a
// non-Latin keyboard layout. advanceSelectedTab(dir, true) wraps, so tab
// navigation is cyclic.
(function() {
function copyLink() {
	Cc["@mozilla.org/widget/clipboardhelper;1"]
		.getService(Ci.nsIClipboardHelper)
		.copyString(gBrowser.selectedBrowser.currentURI.spec);
}

const actions = {
	KeyK : () => gBrowser.tabContainer.advanceSelectedTab(-1, true),
	KeyJ : () => gBrowser.tabContainer.advanceSelectedTab(1, true),
	KeyX : () => gBrowser.removeCurrentTab(),
	KeyY : copyLink,
};

function onKeyDown(event) {
	// Ctrl only — let Ctrl+Shift / Ctrl+Alt combos through.
	if (!event.ctrlKey || event.shiftKey || event.altKey || event.metaKey)
		return;
	const action = actions[event.code];
	if (!action)
		return;
	event.preventDefault();
	event.stopPropagation();
	action();
}

// Re-running this script (new window / live reload) must not stack
// listeners, so drop any previous one first.
if (window.__qfTabNav)
	window.removeEventListener("keydown", window.__qfTabNav, true);
window.__qfTabNav = onKeyDown;
window.addEventListener("keydown", onKeyDown, true);
})();
