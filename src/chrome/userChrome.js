// Bind loader. Run once per browser window by config.js (fx-autoconfig).
// Loads every *.js file in `chrome/binds/`, sorted by name, into this window.
// Drop a new file in `binds/` to add more keybinds — no other wiring needed.
(function() {
try {
	const dir = Services.dirsvc.get("ProfD", Ci.nsIFile);
	dir.append("chrome");
	dir.append("binds");
	if (!dir.exists() || !dir.isDirectory())
		return;

	const files = [];
	const entries = dir.directoryEntries;
	while (entries.hasMoreElements()) {
		const f = entries.getNext().QueryInterface(Ci.nsIFile);
		if (f.isFile() && f.leafName.endsWith(".js"))
			files.push(f);
	}
	files.sort((a, b) => a.leafName.localeCompare(b.leafName));

	for (const f of files) {
		const url = Services.io.newFileURI(f).spec + "?" + f.lastModifiedTime;
		Services.scriptloader.loadSubScript(url, window);
	}
} catch (e) {
	Cu.reportError(e);
}
})();
