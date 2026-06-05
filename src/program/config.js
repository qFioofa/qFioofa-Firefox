// NOTE: the first line of an autoconfig file is always ignored — keep it a
// comment.
//
// Minimal userChrome.js loader. Lives in the Firefox install directory and is
// activated by defaults/pref/config-prefs.js. On every new browser window it
// runs `chrome/userChrome.js` from the active profile, which in turn loads the
// bind scripts under `chrome/binds/`.
try {
	const obs = {
		observe : function(win, topic) {
			if (topic !== "domwindowopened")
				return;
			win.addEventListener(
				"load",
				function onLoad() {
					win.removeEventListener("load", onLoad);
					const href = win.location && win.location.href;
					if (href !== "chrome://browser/content/browser.xhtml" &&
						href !== "chrome://browser/content/browser.xul") {
						return;
					}
					try {
						const file = Services.dirsvc.get("ProfD", Ci.nsIFile);
						file.append("chrome");
						file.append("userChrome.js");
						if (!file.exists())
							return;
						// Cache-bust on file mtime so edits load without a
						// profile reset.
						const url = Services.io.newFileURI(file).spec + "?" +
									file.lastModifiedTime;
						Services.scriptloader.loadSubScript(url, win);
					} catch (e) {
						Cu.reportError(e);
					}
				},
				false,
			);
		},
	};
	Services.obs.addObserver(obs, "domwindowopened", false);
} catch (e) {
	Cu.reportError(e);
}
