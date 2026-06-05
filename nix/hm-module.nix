# Home Manager module: applies the qFioofa-Firefox config declaratively.
#
# Usage (flake): add this repo's input, then in your home-manager config:
#
#   imports = [ qfioofa-firefox.homeManagerModules.default ];
#   programs.qfioofa-firefox.enable = true;
#
# It wires up programs.firefox with the autoconfig-wrapped package (so the
# Ctrl tab binds load), the userChrome/userContent stylesheets, the user.js
# preferences, and the bind loader + chrome/binds/ scripts in the profile.
{ self, wrapFirefox }:
{
  config,
  lib,
  pkgs,
  ...
}:
let
  cfg = config.programs.qfioofa-firefox;
  src = self + "/src";
  chromeDir = ".mozilla/firefox/${cfg.profile}/chrome";
in
{
  options.programs.qfioofa-firefox = {
    enable = lib.mkEnableOption "the qFioofa-Firefox configuration";

    profile = lib.mkOption {
      type = lib.types.str;
      default = "default";
      example = "default-release";
      description = ''
        Name of the Firefox profile to apply the config to. Must match the
        profiles.<name> key managed by programs.firefox (its on-disk path
        defaults to this name).
      '';
    };

    package = lib.mkOption {
      type = lib.types.package;
      default = wrapFirefox pkgs.firefox;
      defaultText = lib.literalExpression "pkgs.firefox wrapped with the autoconfig loader";
      description = "Firefox package, wrapped with the autoconfig keybind loader.";
    };
  };

  config = lib.mkIf cfg.enable {
    programs.firefox = {
      enable = true;
      package = cfg.package;

      profiles.${cfg.profile} = {
        userChrome = builtins.readFile (src + "/chrome/userChrome.css");
        userContent = builtins.readFile (src + "/chrome/userContent.css");
        # user.js is already a list of user_pref(...) calls — append verbatim.
        extraConfig = builtins.readFile (src + "/user.js");
      };
    };

    # The bind loader and bind scripts live in the profile's chrome dir, next
    # to the userChrome.css that programs.firefox writes.
    home.file = {
      "${chromeDir}/userChrome.js".source = src + "/chrome/userChrome.js";
      "${chromeDir}/binds".source = src + "/chrome/binds";
    };
  };
}
