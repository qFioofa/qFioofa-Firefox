{
  description = "qFioofa-Firefox — personal Firefox config (prefs, userChrome, Ctrl tab binds) as a flake";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

  outputs =
    { self, nixpkgs }:
    let
      systems = [
        "x86_64-linux"
        "aarch64-linux"
      ];
      forAllSystems = f: nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});

      # Firefox's program dir is in the read-only Nix store, so deploy.sh can't
      # drop the autoconfig loader (config.js) in. extraPrefs is appended to the
      # autoconfig file the nixpkgs wrapper already sets up, runs in the same
      # privileged context, and loads chrome/userChrome.js -> chrome/binds/.
      wrapFirefox =
        firefox:
        firefox.override {
          extraPrefs = builtins.readFile ./src/program/config.js;
        };
    in
    {
      # Adds `firefox-qfioofa`, the bind-loader-enabled Firefox.
      overlays.default = final: prev: {
        firefox-qfioofa = wrapFirefox prev.firefox;
      };

      # `nix build` / use as programs.firefox.package directly.
      packages = forAllSystems (pkgs: {
        default = wrapFirefox pkgs.firefox;
        firefox = wrapFirefox pkgs.firefox;
      });

      # The full declarative integration (profile prefs, CSS, binds, package).
      homeManagerModules.default = import ./nix/hm-module.nix { inherit self wrapFirefox; };
      homeManagerModules.qfioofa-firefox = self.homeManagerModules.default;

      formatter = forAllSystems (pkgs: pkgs.nixfmt);
    };
}
