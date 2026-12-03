#!/usr/bin/env python3
"""Build a v93 reference bundle for the JavaScript oracle and browser regression tests."""
import argparse
import json
from pathlib import Path
import shutil


def encode(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def bundle(source, output):
    output.mkdir(parents=True, exist_ok=True)
    assets = output / "mini"
    if assets.exists():
        shutil.rmtree(assets)

    templates, styles, configs, modules = {}, {}, {}, {}
    for path in sorted(source.rglob("*")):
        if not path.is_file():
            continue
        name = path.relative_to(source).as_posix()
        suffix = path.suffix.lower()
        if suffix == ".js":
            contents = path.read_text(encoding="utf-8")
            if name == "pages/ziliao/xuanze/history/index.js":
                # The recovered strict-mode module assigns f when it reads the first record.
                declaration = 'c = "", d = wx.getStorageSync("listData")'
                if contents.count(declaration) != 1:
                    raise ValueError("The archived analysis history declaration has changed")
                contents = contents.replace(declaration, 'f = "", ' + declaration, 1)
            modules[name] = contents
        elif suffix == ".json":
            configs[name] = json.loads(path.read_text(encoding="utf-8"))
        elif suffix == ".wxml":
            templates[name] = path.read_text(encoding="utf-8")
        elif suffix == ".wxss":
            styles[name] = path.read_text(encoding="utf-8")
        else:
            target = assets / name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(path, target)

    app_config = configs["app.json"]
    routes = list(app_config["pages"])
    for subpackage in app_config.get("subPackages", app_config.get("subpackages", [])):
        routes.extend(f'{subpackage["root"].rstrip("/")}/{page}' for page in subpackage["pages"])
    for route in routes:
        if route + ".js" not in modules or route + ".wxml" not in templates:
            raise ValueError(f"Missing JavaScript or WXML for {route}")
    payload = {"templates": templates, "styles": styles, "configs": configs, "routes": routes}
    with (output / "mini-source.js").open("w", encoding="utf-8") as stream:
        stream.write("window.MiniProgramSource = " + encode(payload) + ";\n")
        stream.write("window.MiniProgramSource.modules = Object.freeze({\n")
        for name, contents in modules.items():
            stream.write(encode(name) + ": function(require, module, exports, __filename, __dirname, setTimeout, clearTimeout, setInterval, clearInterval) {\n")
            stream.write(contents + "\n},\n")
        stream.write("});\n")


def main():
    arguments = argparse.ArgumentParser(description=__doc__)
    arguments.add_argument("--input", type=Path, required=True)
    arguments.add_argument("--output", type=Path, required=True)
    options = arguments.parse_args()
    bundle(options.input, options.output)


if __name__ == "__main__":
    main()
