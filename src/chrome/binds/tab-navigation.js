// Ctrl-based tab navigation and actions.
//
//   Ctrl+k -> previous tab (-1)        cycles at the ends
//   Ctrl+j -> next tab     (+1)        cycles at the ends
//   Ctrl+x -> close the current tab
//   Ctrl+y -> copy the current tab's link to the clipboard
//
// `advanceSelectedTab(dir, true)` wraps around, so navigation is cyclic.
// These override Firefox built-ins on the same chords (Ctrl+K search,
// Ctrl+J downloads, Ctrl+X cut, Ctrl+Y redo). Edit the keys below and
// re-run the deploy script to change them. "accel" is Ctrl on Linux/Windows.
(function () {
  const MOD = "accel";

  const copyLink =
    "Cc['@mozilla.org/widget/clipboardhelper;1']" +
    ".getService(Ci.nsIClipboardHelper)" +
    ".copyString(gBrowser.selectedBrowser.currentURI.spec);";

  const binds = [
    ["tab-prev",      "k", MOD, "gBrowser.tabContainer.advanceSelectedTab(-1, true);"],
    ["tab-next",      "j", MOD, "gBrowser.tabContainer.advanceSelectedTab(1, true);"],
    ["tab-close",     "x", MOD, "gBrowser.removeCurrentTab();"],
    ["tab-copy-link", "y", MOD, copyLink],
  ];

  const existing = document.getElementById("vim-tab-nav-keyset");
  if (existing) existing.remove();

  const keyset = document.createXULElement("keyset");
  keyset.id = "vim-tab-nav-keyset";

  for (const [id, key, modifiers, command] of binds) {
    const k = document.createXULElement("key");
    k.id = id;
    k.setAttribute("key", key);
    k.setAttribute("modifiers", modifiers);
    k.setAttribute("oncommand", command);
    keyset.appendChild(k);
  }

  document.documentElement.appendChild(keyset);
})();
